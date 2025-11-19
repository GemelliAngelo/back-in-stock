export interface Product {
  productId: string;
  productName: string;
  brand: string;
  brandId: number;
  brandImageUrl: string | null;
  linkText: string;
  productReference: string;
  productReferenceCode: string;
  categoryId: string;
  productTitle: string;
  metaTagDescription: string;
  releaseDate: string;
  clusterHighlights: Record<string, any>;
  productClusters: Record<string, any>;
  searchableClusters: Record<string, any>;
  categories: string[];
  categoriesIds: string[];
  link: string;
  isSparePart: boolean[];
  CategoriaPartiDiRicambio: string[];
  showPrice: boolean[];
  sellable: boolean[];
  status: string[];
  cCode: string[];
  Disponibilita: string[];
  SpareSpecs: string[];
  allSpecifications: string[];
  allSpecificationsGroups: string[];
  description: string;
  items: Item[];
}

interface Item{
    itemId: string;
}
