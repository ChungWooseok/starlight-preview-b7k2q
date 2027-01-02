(()=>{"use strict";
const base="https://xn--hq1bt8vba426f.com";
function link(root,label,path){const a=document.createElement("a");a.textContent=label;a.href=base+path;a.className="primary";root.append(a)}
async function mount(root){if(!root)return;const p=document.createElement("p");p.textContent="새 홈페이지는 무료 체험 전용입니다. 기존 회원 정보와 이용권은 기존 사주도사에서 계속 이용할 수 있어요. 이 화면에서는 회원 서버에 연결하지 않습니다.";root.replaceChildren(p);link(root,"기존 사주도사에서 로그인 및 이용권 이용","/tarot/index.html?login=1");link(root,"기존 사주도사에서 기기 결과 보관함 열기","/archive.html")}
window.SajuServiceBridge=Object.freeze({mount});})();