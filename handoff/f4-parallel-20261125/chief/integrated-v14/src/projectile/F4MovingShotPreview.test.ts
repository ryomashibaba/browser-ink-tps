import {expect,it} from 'vitest';
import {f4MayCrossShooterLine as moves} from './F4MovingShotPreview';
const line={dx:0,dz:10},r=.28;
it('warns about clear lateral drift but not forward motion towards the player',()=>{
 expect(moves({dx:.08,dz:0},line,8,r)).toBe(true);
 expect(moves({dx:0,dz:-.08},line,18,r)).toBe(false);
 expect(moves({dx:.01,dz:.02},line,18,r)).toBe(false);
});
it('does not infer imminent drift from a different vertical line, teleport or brief flight',()=>{
 expect(moves({dx:.08,dz:0},{dx:0,dz:0},12,r)).toBe(false);
 expect(moves({dx:2,dz:0},line,30,r)).toBe(false);
 expect(moves({dx:.08,dz:0},line,2,r)).toBe(false);
 expect(moves({dx:.013,dz:0},line,200,r)).toBe(false);
 expect(moves({dx:NaN,dz:0},line,10,r)).toBe(false);
});
