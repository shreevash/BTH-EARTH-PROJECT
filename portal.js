const SUPABASE_URL = window.BTH_SUPABASE_URL;
const SUPABASE_KEY = window.BTH_SUPABASE_ANON_KEY;
const ready = SUPABASE_URL && SUPABASE_KEY && !SUPABASE_URL.includes("YOUR-PROJECT") && !SUPABASE_KEY.includes("YOUR-");
const client = ready ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const $ = (id) => document.getElementById(id);
const notice = (message, kind = "info") => { const el=$("notice"); if(el){el.textContent=message;el.className="notice "+kind;el.hidden=false;} };
const fmtDate = (value) => new Date(value).toLocaleString();
const categories = ["Environment Art","Characters & Clothing","3D Models","Animation","Audio","Writing & Lore","Programming","Other"];
let currentUser = null;

function showSetup(){ $("setup-warning").hidden=false; $("auth-panel").hidden=true; $("portal-panel").hidden=true; }
function setSignedIn(user){ currentUser=user; $("auth-panel").hidden=true; $("portal-panel").hidden=false; $("user-label").textContent=user.email; loadSubmissions(); }
async function refreshSession(){
 if(!client){showSetup();return;}
 const {data:{session}}=await client.auth.getSession();
 if(session) setSignedIn(session.user);
 else {$("auth-panel").hidden=false;$("portal-panel").hidden=true;$("setup-warning").hidden=true;}
}
$("auth-form").addEventListener("submit",async(e)=>{
 e.preventDefault(); if(!client)return;
 const email=$("email").value.trim(), password=$("password").value;
 const mode=$("auth-mode").value;
 const result=mode==="signup"?await client.auth.signUp({email,password,options:{emailRedirectTo:"https://shreevash.github.io/BTH-EARTH-PROJECT/creator.html"}}):await client.auth.signInWithPassword({email,password});
 if(result.error){notice(result.error.message,"error");return;}
 if(mode==="signup"&&!result.data.session){notice("Account created. Check your email to confirm it, then sign in.","success");return;}
 notice("Signed in successfully.","success"); setSignedIn(result.data.user);
});
$("auth-mode").addEventListener("change",()=>{$("auth-submit").textContent=$("auth-mode").value==="signup"?"Create account":"Sign in";});
$("signout").addEventListener("click",async()=>{await client.auth.signOut();currentUser=null;$("auth-panel").hidden=false;$("portal-panel").hidden=true;notice("You have signed out.");});
$("submission-form").addEventListener("submit",async(e)=>{
 e.preventDefault(); if(!client||!currentUser)return;
 const file=$("work-file").files[0];
 if(!file){notice("Choose a file first.","error");return;}
 if(file.size>50*1024*1024){notice("File is larger than the 50 MB limit.","error");return;}
 const allowed=["image/png","image/jpeg","image/webp","application/pdf","model/gltf-binary","model/gltf+json","application/zip","application/x-zip-compressed","audio/mpeg","audio/wav","video/mp4"];
 if(file.type&&!allowed.includes(file.type)){notice("This file type is not supported. Use an image, PDF, GLB/GLTF, ZIP, MP3, WAV or MP4.","error");return;}
 const submit=$("submit-work");submit.disabled=true;submit.textContent="Uploading…";
 const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
 const path=currentUser.id+"/"+crypto.randomUUID()+"/"+safeName;
 try{
  const upload=await client.storage.from("bth-submissions").upload(path,file,{upsert:false,contentType:file.type||"application/octet-stream"});
  if(upload.error)throw upload.error;
  const payload={user_id:currentUser.id,creator_alias:$("creator-alias").value.trim(),title:$("work-title").value.trim(),category:$("category").value,description:$("description").value.trim(),file_path:path,file_name:file.name,file_size:file.size};
  const inserted=await client.from("submissions").insert(payload).select("submission_code").single();
  if(inserted.error){await client.storage.from("bth-submissions").remove([path]);throw inserted.error;}
  notice("Submission received. Your ID is "+inserted.data.submission_code,"success");
  $("submission-form").reset();await loadSubmissions();
 }catch(err){notice(err.message||"Upload failed. Please try again.","error");}
 finally{submit.disabled=false;submit.textContent="Send submission";}
});
async function loadSubmissions(){
 const {data,error}=await client.from("submissions").select("submission_code,title,category,status,reviewer_note,created_at").order("created_at",{ascending:false});
 if(error){notice(error.message,"error");return;}
 const list=$("my-submissions");
 if(!data.length){list.innerHTML='<p class="empty">No submissions yet. Your first project can start here.</p>';return;}
 list.innerHTML=data.map(s=>'<article class="submission-card"><div class="submission-head"><strong>'+escapeHtml(s.title)+'</strong><span class="status status-'+s.status.toLowerCase().replaceAll(" ","-")+'">'+escapeHtml(s.status)+'</span></div><p>'+escapeHtml(s.submission_code)+' · '+escapeHtml(s.category)+'</p><small>'+fmtDate(s.created_at)+'</small>'+(s.reviewer_note?'<p class="review-note">Reviewer: '+escapeHtml(s.reviewer_note)+'</p>':'')+'</article>').join("");
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
if(client) client.auth.onAuthStateChange((_event,session)=>{if(session&&!currentUser)setSignedIn(session.user);});
refreshSession();
