// What the baseline records for each replayed cart. Changing this shape changes what "no regression" means.
export interface Outcome {
  orderRef: string;
  status: 'accepted' | 'rejected';
  reason: string | null; // a code such as OUT_OF_STOCK, or null when accepted
  reserved: { sku: string; quantity: number }[];
  message: string; // the SMS the customer gets
}
