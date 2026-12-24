// Accessible name, description, role, and focusability of the first node matching a selector, through CDP.
export async function ax(page, selector) {
    const cdp = await page.context().newCDPSession(page);
    const { root } = await cdp.send('DOM.getDocument', { depth: -1, pierce: true });
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector });
    if (!nodeId) { await cdp.detach(); return null; }
    const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false });
    await cdp.detach();
    const n = nodes[0];
    const prop = name => n.properties?.find(p => p.name === name)?.value?.value;
    return { role: n.role?.value, name: n.name?.value, description: n.description?.value ?? '', ignored: n.ignored, disabled: prop('disabled') ?? false, focusable: prop('focusable') ?? false, invalid: prop('invalid') };
}
