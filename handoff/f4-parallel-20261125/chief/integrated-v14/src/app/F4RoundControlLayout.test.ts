import {expect,it} from 'vitest';
import {keepF4RoundActionVisible} from './F4RoundControlLayout';

it('keeps the real start/resume control separate from the scrollable menu',()=>{
 class FakeElement {
  children:FakeElement[]=[];
  parent:FakeElement|null=null;
  dataset:Record<string,string>={};
  style:Record<string,string>={};
  ownerDocument={createElement:()=>new FakeElement()};
  append(...nodes:FakeElement[]){
   for(const node of nodes){
    if(node.parent)node.parent.children=node.parent.children.filter(child=>child!==node);
    this.children.push(node);
    node.parent=this;
   }
  }
 }
 const panel=new FakeElement(),loadout=new FakeElement(),readyStatus=new FakeElement(),
       action=Object.assign(new FakeElement(),{disabled:true}),optional=new FakeElement();
 panel.append(loadout,readyStatus,action,optional);
 const {shell,body,footer}=keepF4RoundActionVisible(
  panel as unknown as HTMLElement,action as unknown as HTMLButtonElement);
 expect(panel.children).toEqual([shell]);
 expect(body.children).toEqual([loadout,readyStatus,optional]);
 expect(footer.children).toEqual([action]); // not a duplicate synthetic button
 expect(action.disabled).toBe(true); // real terrain/score readiness still owns it
 expect(shell.style.cssText).toContain('minmax(0,1fr) auto');
 expect(shell.style.cssText).toContain('100dvh - 24px');
 expect(body.style.cssText).toContain('overflow-y:auto');
 expect(footer.style.cssText).not.toContain('overflow');
 expect(panel.style.top).toBe('50%');
});
