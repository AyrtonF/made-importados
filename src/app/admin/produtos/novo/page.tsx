import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";

export default function NovoProdutoPage() {
  return (
    <>
      <PageHeader title="Novo produto" />
      <ProductForm />
    </>
  );
}
