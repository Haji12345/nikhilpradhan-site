// shallow depth of field, tone mapping and a soft vignette in one pass. The photograph (alpha 0) skips all of it.
import * as THREE from 'three';
export class Lens{constructor(R,small){this.R=R;this.small=small;this.rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)});
 this.rm=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:2,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)});this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.sc=new THREE.Scene();
 this.m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:this.rt.texture},d:{value:this.rt.depthTexture},px:{value:new THREE.Vector2()},nf:{value:new THREE.Vector2()},foc:{value:13},amt:{value:1},lc:{value:new THREE.Vector2(.3,.55)},asp:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 u;uniform sampler2D t,d;uniform vec2 px,nf,lc;uniform float foc,amt,asp;
 float vz(vec2 p){float z=texture2D(d,p).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}
 float coc(float z){return clamp((z-foc-1.9)/7.,0.,1.);}
 float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){vec4 c=texture2D(t,u);${small?'':`float k=coc(vz(u))*amt;if(k>.02){float R=k*4.2;vec4 s=c;float w=1.;float ph=ign(gl_FragCoord.xy)*6.283;for(int i=0;i<18;i++){float r=sqrt((float(i)+.5)/18.),a=float(i)*2.39996+ph;vec2 q=u+vec2(cos(a),sin(a))*r*R*px;float kk=coc(vz(q))*amt;float ww=smoothstep(0.,.25,kk);s+=texture2D(t,q)*ww;w+=ww;}s/=w;c=vec4(s.rgb,mix(c.a,s.a,1.));}`}
  vec3 h=c.rgb;vec2 q=(u-lc)*vec2(asp,1.);float v=smoothstep(1.25,.12,length(q*vec2(.82,.95)));h*=mix(.74,1.035,v);
  vec3 o=mix(c.rgb,h,clamp(c.a,0.,1.));gl_FragColor=vec4(o,1.);
  gl_FragColor.rgb+=(ign(gl_FragCoord.xy+7.)-.5)/170.;}`});
 this.sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.m))}
 size(w,h){const p=this.R.getPixelRatio();this.w=w;this.h=h;this.rt.setSize(Math.round(w*p),Math.round(h*p));this.k=0;this.m.uniforms.px.value.set(1/w,1/h);this.m.uniforms.asp.value=w/h}
 quick(k){const p=this.R.getPixelRatio()*k;if(this.k==k)return;this.k=k;this.rm.setSize(Math.round(this.w*p),Math.round(this.h*p))}
 render(S,c,foc,amt,lc){const U=this.m.uniforms;U.nf.value.set(c.near,c.far);U.foc.value=foc;U.amt.value=amt;U.lc.value.set(...lc);const q=this.fast?this.rm:this.rt;U.t.value=q.texture;U.d.value=q.depthTexture;this.R.setRenderTarget(q);this.R.render(S,c);this.R.setRenderTarget(null);this.R.render(this.sc,this.cam)}}
