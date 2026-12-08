<?php
// Executar com o PHP e php.ini do LocalWP. Sem --apply, apenas verifica.
$apply = in_array('--apply', $argv, true);
$repairMedia = in_array('--repair-media', $argv, true);
$wpRoot = getenv('USERPROFILE') . '/Local Sites/estradas-headless/app/public';
$sampleRoot = realpath(__DIR__ . '/../../local-news-sample');
if (!$sampleRoot) throw new RuntimeException('Amostra não encontrada');
$config = file_get_contents($wpRoot . '/wp-config.php');
if (!preg_match("/define\(\s*'DB_HOST'\s*,\s*'(localhost|127\.0\.0\.1)'\s*\)/", $config)) {
    throw new RuntimeException('DB_HOST deve ser explicitamente local');
}
define('DISABLE_WP_CRON', true);
define('WP_HTTP_BLOCK_EXTERNAL', true);
define('WP_IMPORTING', true);
$_SERVER['HTTP_HOST'] = 'estradas-headless.local';
$_SERVER['SERVER_NAME'] = 'estradas-headless.local';
require $wpRoot . '/wp-load.php';
foreach (['home', 'siteurl'] as $option) {
    if (parse_url(get_option($option), PHP_URL_HOST) !== 'estradas-headless.local') {
        throw new RuntimeException('Destino WordPress não local: operação recusada');
    }
}
$manifest = json_decode(file_get_contents($sampleRoot . '/manifest.json'), true, 512, JSON_THROW_ON_ERROR);
if ($manifest['source'] !== 'https://estradas.com.br' || count($manifest['posts']) > 5) {
    throw new RuntimeException('Amostra fora do escopo');
}
foreach ($manifest['media'] as $item) {
    $file = realpath($sampleRoot . '/' . $item['file']);
    if (!$file || !str_starts_with($file, $sampleRoot . DIRECTORY_SEPARATOR . 'media' . DIRECTORY_SEPARATOR) || !getimagesize($file)) {
        throw new RuntimeException('Arquivo de mídia inválido');
    }
}
echo json_encode(['mode' => $apply ? 'apply' : 'check', 'target' => home_url(), 'posts' => count($manifest['posts']), 'images' => count($manifest['media'])]) . PHP_EOL;
if (!$apply) exit;

require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/image.php';
// Registro dos posts locais anteriores, sem usuários, senhas ou configuração.
$snapshot = $sampleRoot . '/local-posts-before-import.json';
if (!file_exists($snapshot)) file_put_contents($snapshot, wp_json_encode(get_posts(['post_type' => 'post', 'post_status' => 'any', 'numberposts' => -1]), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
$images = [];
foreach ($manifest['media'] as $item) {
    $existing = get_posts(['post_type' => 'attachment', 'post_status' => 'inherit', 'meta_key' => '_estradas_sample_source', 'meta_value' => $item['source'], 'fields' => 'ids', 'numberposts' => 1]);
    $id = $existing[0] ?? 0;
    if (!$id) {
        $temp = wp_tempnam(basename($item['file']));
        copy($sampleRoot . '/' . $item['file'], $temp);
        $id = media_handle_sideload(['name' => basename(parse_url($item['source'], PHP_URL_PATH)), 'tmp_name' => $temp], 0);
        if (is_wp_error($id)) throw new RuntimeException($id->get_error_message());
        update_post_meta($id, '_estradas_sample_source', $item['source']);
    }
    $images[$item['source']] = ['id' => $id, 'url' => wp_get_attachment_url($id)];
}
foreach ($manifest['posts'] as $item) {
    if (parse_url($item['sourceUrl'], PHP_URL_HOST) !== 'estradas.com.br') throw new RuntimeException('Origem inválida');
    $existing = get_posts(['post_type' => 'post', 'post_status' => 'any', 'meta_key' => '_estradas_sample_source', 'meta_value' => $item['sourceUrl'], 'fields' => 'ids', 'numberposts' => 1]);
    if ($existing) {
        if ($repairMedia) {
            $links = new WP_HTML_Tag_Processor(get_post_field('post_content', $existing[0]));
            while ($links->next_tag('A')) {
                $href = $links->get_attribute('href');
                if (isset($images[$href])) $links->set_attribute('href', $images[$href]['url']);
            }
            wp_update_post(wp_slash(['ID' => $existing[0], 'post_content' => $links->get_updated_html()]));
            echo 'Localized media links in post ' . $existing[0] . PHP_EOL;
        } else echo 'Skipped existing local post ' . $existing[0] . PHP_EOL;
        continue;
    }
    $categories = [];
    foreach ($item['categories'] as $category) {
        $term = term_exists($category['slug'], 'category');
        if (!$term) $term = wp_insert_term(html_entity_decode($category['name'], ENT_QUOTES | ENT_HTML5, 'UTF-8'), 'category', ['slug' => $category['slug']]);
        if (is_wp_error($term)) throw new RuntimeException($term->get_error_message());
        $categories[] = (int) $term['term_id'];
    }
    $html = wp_kses_post($item['content']);
    $links = new WP_HTML_Tag_Processor($html);
    while ($links->next_tag('A')) {
        $href = $links->get_attribute('href');
        if (isset($images[$href])) $links->set_attribute('href', $images[$href]['url']);
    }
    $html = $links->get_updated_html();
    $processor = new WP_HTML_Tag_Processor($html);
    while ($processor->next_tag('IMG')) {
        $source = $processor->get_attribute('src');
        $processor->remove_attribute('srcset');
        $processor->remove_attribute('sizes');
        $processor->remove_attribute('data-src');
        $processor->remove_attribute('data-srcset');
        if (isset($images[$source])) $processor->set_attribute('src', $images[$source]['url']);
        else $processor->remove_attribute('src');
    }
    $id = wp_insert_post(wp_slash([
        'post_title' => html_entity_decode($item['title'], ENT_QUOTES | ENT_HTML5, 'UTF-8'),
        'post_content' => $processor->get_updated_html(), 'post_excerpt' => wp_kses_post($item['excerpt']),
        'post_name' => $item['slug'], 'post_date' => $item['date'], 'post_date_gmt' => $item['dateGmt'],
        'post_status' => 'publish', 'post_type' => 'post', 'post_category' => $categories,
        'comment_status' => 'closed', 'ping_status' => 'closed',
    ]), true);
    if (is_wp_error($id)) throw new RuntimeException($id->get_error_message());
    update_post_meta($id, '_estradas_sample_source', $item['sourceUrl']);
    update_post_meta($id, '_estradas_sample_collected_at', $manifest['collectedAt']);
    update_post_meta($id, '_estradas_sample_source_modified', $item['modified']);
    if (isset($images[$item['featured']])) {
        $imageId = $images[$item['featured']]['id'];
        set_post_thumbnail($id, $imageId);
        update_post_meta($imageId, '_wp_attachment_image_alt', sanitize_text_field($item['imageAlt']));
        wp_update_post(wp_slash(['ID' => $imageId, 'post_parent' => $id, 'post_excerpt' => wp_kses_post($item['imageCaption'])]));
    }
    echo 'Created local post ' . $id . ' / ' . $item['slug'] . PHP_EOL;
}
