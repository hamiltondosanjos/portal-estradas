export function checklistProgress(checked: number, total: number) {
  const count = Math.max(0, Math.min(checked, total));
  return {
    count,
    label: `${count} de ${total} ${total === 1 ? 'item conferido' : 'itens conferidos'}`,
  };
}
