import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Check, ChevronLeft, Film, Layers, Mail, MessageCircle, Pencil, Plus, Save, ShieldCheck, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { LanceflixLogo } from "./lanceflix-logo";
import { useStudent } from "./student-provider";
import { catalogEntrySchema, hydrateEntries, imageChoices, planPriceSchema, formatPlanPrice, type CatalogEntry } from "@/lib/catalog-management";
import { markContactHandled, readAdminData, saveCatalogEntry, saveEpisodeMedia, savePlanPrice } from "@/lib/admin.functions";
import { supabase } from "@/integrations/supabase/client";
import type { PaymentEnvironment } from "@/lib/access-plan";

export function AdminPanel() {
  const student = useStudent();
  const cache = useQueryClient();
  const load = useServerFn(readAdminData);
  const save = useServerFn(saveCatalogEntry);
  const priceSave = useServerFn(savePlanPrice);
  const mediaSave = useServerFn(saveEpisodeMedia);
  const handleContact = useServerFn(markContactHandled);
  const query = useQuery({queryKey:["admin-data",student.user?.id],enabled:student.isAdmin,queryFn:()=>load()});
  const [edit,setEdit] = useState<CatalogEntry|null>(null);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const [search,setSearch] = useState("");
  const [environment,setEnvironment] = useState<PaymentEnvironment>("sandbox");
  const [amount,setAmount] = useState("");
  const [uploadFor,setUploadFor] = useState<string|null>(null);
  const entries = hydrateEntries((query.data?.entries ?? []) as CatalogEntry[]);
  async function refresh() { await Promise.all([cache.invalidateQueries({queryKey:["admin-data"]}),cache.invalidateQueries({queryKey:["public-catalog"]}),cache.invalidateQueries({queryKey:["available-videos"]})]); }
  function create(kind: CatalogEntry["kind"]) {
    const number = Math.max(0,...entries.filter(item=>item.kind==="season").map(item=>item.season_number??0))+1;
    setEdit({id:kind==="season"?`temporada-${number}`:`${kind}-${crypto.randomUUID()}`,kind,title:"",description:"",image_key:"caminho",season_number:kind==="offer"?null:kind==="season"?number:1,chapter_number:kind==="episode"?Math.max(0,...entries.filter(item=>item.kind==="episode"&&item.season_number===1).map(item=>item.chapter_number??0))+1:null,href:kind==="offer"?"https://larimobi.com/":"",published:false,position:entries.filter(item=>item.kind===kind).length});
  }
  async function submit(event:FormEvent) {
    event.preventDefault(); if(!edit||busy) return;
    const parsed=catalogEntrySchema.safeParse(edit); if(!parsed.success){setNotice(parsed.error.issues[0]?.message??"Confira os campos.");return;}
    setBusy(true);setNotice("");
    try{const result=await save({data:parsed.data});if(result.error)setNotice(result.error);else{setEdit(null);await refresh();setNotice("Alterações salvas.");}}catch{setNotice("Não foi possível salvar.");}finally{setBusy(false);}
  }
  async function updatePrice(event:FormEvent) {
    event.preventDefault();const parsed=planPriceSchema.safeParse({environment,amount:Math.round(Number(amount.replace(",","."))*100)});
    if(!parsed.success){setNotice(parsed.error.issues[0]?.message??"Confira o preço.");return;}
    if(!window.confirm(`Confirmar ${formatPlanPrice(parsed.data.amount)} para novas compras em ${environment==="sandbox"?"teste":"pagamentos reais"}?`))return;
    setBusy(true);setNotice("");try{const result=await priceSave({data:parsed.data});if(result.error)setNotice(result.error);else{await refresh();setAmount("");setNotice("Preço atualizado. Compras anteriores permanecem válidas.");}}catch{setNotice("Não foi possível atualizar o preço.");}finally{setBusy(false);}
  }
  async function upload(file:File|undefined,id:string) {
    if(!file)return;if(file.type!=="video/mp4"||file.size>50*1024*1024){setNotice("Escolha um vídeo MP4 de até 50 MB.");return;}
    setUploadFor(id);setNotice("");
    try {const path=`episodes/${id}/${crypto.randomUUID()}.mp4`;const result=await supabase.storage.from("episode-videos").upload(path,file,{contentType:"video/mp4"});if(result.error)throw result.error;const linked=await mediaSave({data:{episodeId:id,path}});if(linked.error)throw new Error(linked.error);await refresh();setNotice("Vídeo enviado e vinculado ao episódio.");}catch(failure){setNotice(failure instanceof Error?failure.message:"Não foi possível enviar o vídeo.");}finally{setUploadFor(null);}
  }
  async function mark(id:string,status:"new"|"handled") {setBusy(true);try{const result=await handleContact({data:{id,status}});if(result.error)setNotice(result.error);else await refresh();}catch{setNotice("Não foi possível atualizar o contato.");}finally{setBusy(false);}}
  if(!student.ready)return <main className="p-10 text-muted-foreground">Carregando…</main>;
  if(!student.user||!student.isAdmin)return <main className="mx-auto max-w-lg space-y-6 px-6 py-14"><LanceflixLogo className="text-3xl" /><ShieldCheck className="size-10 text-primary" /><h1 className="text-3xl font-semibold">Administração</h1><p className="text-muted-foreground">Acesso exclusivo à conta administrativa autorizada.</p><div className="flex flex-wrap gap-3">{!student.user&&<Button size="touch" onClick={()=>student.setAccountOpen(true)}>Entrar na conta</Button>}<Button asChild size="touch" variant="outline"><Link to="/">Voltar ao Lanceflix</Link></Button></div></main>;
  return <div className="min-h-screen bg-background text-foreground">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-5 md:px-10"><div className="flex items-center gap-5"><LanceflixLogo className="text-3xl" /><span className="border-l border-border pl-5 text-sm text-muted-foreground">Administração</span></div><Button asChild variant="ghost"><Link to="/"><ChevronLeft />Voltar ao catálogo</Link></Button></header>
    <main className="mx-auto max-w-7xl px-5 py-8 md:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold text-primary">CONTROLE DO LANCEFLIX</p><h1 className="mt-2 text-3xl font-bold">Seu catálogo, em dia</h1></div><p className="text-sm text-muted-foreground">{entries.filter(item=>item.kind==="season").length} temporadas · {entries.filter(item=>item.kind==="episode").length} episódios</p></div>
      {notice&&<p role="status" className="my-5 rounded-md border border-border bg-secondary/30 p-4 text-sm">{notice}</p>}
      {query.error&&<p role="alert" className="mt-5 text-destructive">Não foi possível carregar o painel.<Button variant="link" onClick={()=>void query.refetch()}>Tentar novamente</Button></p>}
      <Tabs defaultValue="episode" className="mt-8"><div className="overflow-x-auto"><TabsList className="h-12 gap-1 bg-secondary/30"><TabsTrigger value="episode" className="h-10">Episódios</TabsTrigger><TabsTrigger value="season" className="h-10">Temporadas</TabsTrigger><TabsTrigger value="offer" className="h-10">Ofertas</TabsTrigger><TabsTrigger value="prices" className="h-10">Plano e preços</TabsTrigger><TabsTrigger value="contacts" className="h-10">Contatos da Lia{query.data?.contacts.filter(item=>item.status==="new").length?` · ${query.data.contacts.filter(item=>item.status==="new").length}`:""}</TabsTrigger></TabsList></div>
      {(["episode","season","offer"] as const).map(kind=><TabsContent key={kind} value={kind} className="mt-7"><div className="mb-5 flex flex-wrap items-center gap-3"><Input aria-label="Buscar no painel" placeholder="Buscar título…" value={search} onChange={e=>setSearch(e.target.value)} className="h-12 max-w-sm" /><Button size="touch" className="ml-auto" onClick={()=>create(kind)}><Plus />{kind==="episode"?"Novo episódio":kind==="season"?"Nova temporada":"Nova seleção"}</Button></div>
      <div className="divide-y divide-border border-y border-border">{entries.filter(item=>item.kind===kind&&item.title.toLocaleLowerCase().includes(search.toLocaleLowerCase())).map(item=><article key={item.id} className="flex flex-wrap items-center gap-4 py-4"><img src={imageChoices.find(image=>image.id===item.image_key)?.image} alt="" className="aspect-video w-20 shrink-0 rounded-md object-cover sm:w-28" /><div className="min-w-0 flex-1"><h3 className="text-sm font-semibold sm:text-base">{item.title}</h3><p className="mt-1 text-xs text-muted-foreground">{item.kind!=="offer"&&`Temporada ${item.season_number}${item.kind==="episode"?` · Episódio ${item.chapter_number}`:""} · `}{item.published?"Publicado":"Rascunho"}{item.kind==="episode"&&(query.data?.media.some(row=>row.episode_id===item.id)?" · Vídeo disponível":" · Sem vídeo")}</p></div><div className="flex items-center gap-2">{kind==="episode"&&<label title="Enviar vídeo MP4" className="cursor-pointer"><span className="flex h-12 items-center gap-2 rounded-md border border-input px-3 text-xs"><Upload className="size-4" />{uploadFor===item.id?"Enviando…":"Vídeo"}</span><input className="sr-only" type="file" accept="video/mp4" aria-label={`Enviar vídeo: ${item.title}`} disabled={uploadFor!==null} onChange={e=>void upload(e.target.files?.[0],item.id)} /></label>}<Button variant="outline" size="touch-icon" aria-label={`Editar: ${item.title}`} title="Editar" onClick={()=>{setNotice("");setEdit(item);}}><Pencil /></Button></div></article>)}{query.isPending&&<p className="py-10 text-muted-foreground">Carregando catálogo…</p>}</div></TabsContent>)}
      <TabsContent value="prices" className="mt-7 max-w-xl"><h2 className="text-2xl font-semibold">Acesso permanente</h2><p className="mt-3 text-sm text-muted-foreground">Pagamento único · Um dispositivo por vez · Primeiro episódio gratuito</p><form onSubmit={updatePrice} className="mt-7 space-y-5"><label className="block space-y-2 text-sm">Ambiente<Select value={environment} onValueChange={value=>{if(value==="sandbox"||value==="live")setEnvironment(value);setAmount("");}}><SelectTrigger className="h-12"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="sandbox">Teste</SelectItem><SelectItem value="live">Pagamentos reais</SelectItem></SelectContent></Select></label><p className="text-sm">Preço atual: <strong>{formatPlanPrice(query.data?.prices.find(item=>item.environment===environment)?.amount??4700)}</strong></p><label className="block space-y-2 text-sm">Novo preço (R$)<Input aria-label="Novo preço (R$)" inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="47,00" required className="h-12" /></label><Button type="submit" size="touch" disabled={busy}><Save />Salvar preço</Button></form></TabsContent>
      <TabsContent value="contacts" className="mt-7"><h2 className="mb-6 text-2xl font-semibold">Contatos da Lia</h2><div className="divide-y divide-border">{query.data?.contacts.map(contact=><article key={contact.id} className="space-y-3 py-5"><div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-semibold">{contact.name}</h3><span className="text-xs text-muted-foreground">{new Date(contact.created_at).toLocaleString("pt-BR")} · {contact.status==="new"?"Novo":"Atendido"}</span></div><p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">{contact.message}</p><div className="flex flex-wrap gap-2"><Button asChild variant="outline"><a href={`mailto:${contact.email}`}><Mail />Responder por e-mail</a></Button><Button asChild variant="outline"><a href={`https://wa.me/${contact.whatsapp.length<=11?"55":""}${contact.whatsapp}`} target="_blank" rel="noopener noreferrer"><MessageCircle />WhatsApp</a></Button><Button variant="secondary" disabled={busy} onClick={()=>void mark(contact.id,contact.status==="new"?"handled":"new")}><Check />{contact.status==="new"?"Marcar atendido":"Reabrir"}</Button></div></article>)}{query.data?.contacts.length===0&&<p className="py-8 text-muted-foreground">Nenhum contato recebido.</p>}</div></TabsContent>
      </Tabs>
    </main>
    <Dialog open={edit!==null} onOpenChange={open=>{if(!open&&!busy)setEdit(null);}}><DialogContent className="max-h-[90dvh] max-w-xl overflow-y-auto"><DialogTitle>{edit?.kind==="episode"?"Editar episódio":edit?.kind==="season"?"Editar temporada":"Editar seleção"}</DialogTitle><DialogDescription>Catálogo Lanceflix</DialogDescription>{edit&&<form onSubmit={submit} className="space-y-4"><label className="block space-y-2 text-sm">Título<Input required maxLength={160} value={edit.title} onChange={e=>setEdit({...edit,title:e.target.value})} /></label><label className="block space-y-2 text-sm">Descrição<Textarea maxLength={2000} value={edit.description} onChange={e=>setEdit({...edit,description:e.target.value})} className="min-h-24" /></label><label className="block space-y-2 text-sm">Capa<Select value={edit.image_key} onValueChange={value=>setEdit({...edit,image_key:value})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{imageChoices.map(image=><SelectItem key={image.id} value={image.id}>{image.title}</SelectItem>)}</SelectContent></Select></label><img src={imageChoices.find(image=>image.id===edit.image_key)?.image} alt="Capa selecionada" className="aspect-video w-36 rounded-md object-cover" />
      <div className="grid grid-cols-2 gap-4">{edit.kind!=="offer"&&<label className="block space-y-2 text-sm">Temporada<Input type="number" min={1} max={100} required value={edit.season_number??1} disabled={edit.kind==="season"&&entries.some(item=>item.id===edit.id)} onChange={e=>setEdit({...edit,season_number:Number(e.target.value)})} /></label>}{edit.kind==="episode"&&<label className="block space-y-2 text-sm">Episódio<Input type="number" required min={1} max={1000} value={edit.chapter_number??1} onChange={e=>setEdit({...edit,chapter_number:Number(e.target.value)})} /></label>}<label className="block space-y-2 text-sm">Ordem de exibição<Input type="number" required min={0} value={edit.position} onChange={e=>setEdit({...edit,position:Number(e.target.value)})} /></label></div>
      {edit.kind==="offer"&&<label className="block space-y-2 text-sm">Link Larimobi<Input type="url" required value={edit.href} onChange={e=>setEdit({...edit,href:e.target.value})} /></label>}<label className="flex items-center justify-between text-sm">Publicado<Switch aria-label="Publicado" checked={edit.published} onCheckedChange={value=>setEdit({...edit,published:value})} disabled={edit.id==="caminho"||(edit.kind==="season"&&edit.season_number===1)} /></label>{notice&&<p role="alert" className="text-sm text-destructive">{notice}</p>}<Button type="submit" size="touch" className="w-full" disabled={busy}><Save />{busy?"Salvando…":"Salvar alterações"}</Button></form>}</DialogContent></Dialog>
  </div>;
}