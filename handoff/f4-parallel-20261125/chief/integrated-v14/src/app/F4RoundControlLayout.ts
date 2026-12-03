// Visual-only layout. Keep the caller's actual start/resume button and gate.
export function keepF4RoundActionVisible(panel:HTMLElement,action:HTMLButtonElement){
 const doc=panel.ownerDocument;
 const shell=doc.createElement('div');
 const body=doc.createElement('div');
 const footer=doc.createElement('div');
 shell.dataset.t21F4RoundControls='true';
 // svh is a safe fallback for mobile browser chrome. dvh tracks its live height.
 shell.style.cssText='display:grid;grid-template-rows:minmax(0,1fr) auto;'+
  'max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);';
 body.style.cssText='min-height:0;overflow-y:auto;overscroll-behavior:contain;'+
  'padding:15px 17px 10px;pointer-events:auto;scrollbar-gutter:stable;';
 footer.style.cssText='padding:9px 15px;pointer-events:auto;'+
  'border-top:1px solid rgba(130,235,214,.4);background:#0a2534;';
 const controls=Array.from(panel.children).filter(child=>child!==action);
 body.append(...controls);
 footer.append(action);
 shell.append(body,footer);
 panel.append(shell);
 panel.style.top='50%';
 panel.style.padding='0';
 panel.style.overflow='hidden';
 return {shell,body,footer};
}
