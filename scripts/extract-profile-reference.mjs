import fs from 'node:fs';
import {parseExpression} from '@babel/parser';
const source=fs.readFileSync('C:/Users/hamil/Downloads/prot_tipo_ux_ui_perfil_de_colaborador_estradas_com_br.html','utf8');
const object=source.slice(source.indexOf('const profilesDB =')+'const profilesDB ='.length,source.indexOf('const allOtherCollaborators')).trim().replace(/;\s*$/,'');
function literal(n){
 if(['StringLiteral','NumericLiteral','BooleanLiteral'].includes(n.type))return n.value;
 if(n.type==='NullLiteral')return null;
 if(n.type==='ArrayExpression')return n.elements.map(literal);
 if(n.type==='ObjectExpression')return Object.fromEntries(n.properties.map(p=>{if(p.type!=='ObjectProperty'||p.computed)throw Error('Nonliteral');return[p.key.name??p.key.value,literal(p.value)];}));
 throw Error('Nonliteral '+n.type);
}
fs.copyFileSync('C:/Users/hamil/Downloads/prot_tipo_ux_ui_perfil_de_colaborador_estradas_com_br.html','design-references/collaborator-profile.html');
fs.writeFileSync('src/lib/collaborator-profile-data.json',JSON.stringify(literal(parseExpression(object)),null,2)+'\n');
