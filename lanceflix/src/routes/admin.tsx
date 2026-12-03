import { createFileRoute } from "@tanstack/react-router";
import { AdminPanel } from "@/components/admin-panel";
export const Route = createFileRoute("/admin")({
  staticData:{sitemap:false},
  head:()=>({meta:[{title:"Administração · Lanceflix"},{name:"description",content:"Gestão restrita do catálogo, preços e contatos Lanceflix."},{name:"robots",content:"noindex, nofollow"},{property:"og:title",content:"Administração · Lanceflix"},{property:"og:description",content:"Área de gestão do Lanceflix."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),
  component:AdminPanel,
});