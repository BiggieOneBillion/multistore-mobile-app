# API Integration

The application integrates with a backend services layer to manage data and business logic.

## Overview
All API-related code is centralized in the `services/api/` directory. Each file corresponds to a specific entity or functional area.

## Key Service Modules
- **`auth.ts`**: Handles login, registration, and logout.
- **`product.ts`**: Fetches product listings, featured items, and details.
- **`store.ts`**: Manages store information and listings.
- **`order.ts`**: Handles order creation and retrieval.
- **`cart.ts`**: Manages persistent cart data with the backend.
- **`payment.ts` & `paystack.ts`**: Handles payment processing flows.
- **`user.ts`**: Manages user profile and settings.
- **`wishlist.ts`**: Synchronizes user favorites.
- **`inventory.ts`**: Checks product availability.
- **`categories.ts`**: Fetches product categories.
- **`discount.ts`**: Validates coupons and promotional codes.

## Implementation Details

### React Query
We use `@tanstack/react-query` to manage the server state. This includes:
- **`useQuery`**: For fetching and caching data.
- **`useMutation`**: For performing actions like creating orders or logging in.
- **Automatic Refetching**: Ensures that the data is always up-to-date.

### Axios Instance
Centralized Axios configuration handles base URLs, request headers, and common error handling mechanisms.

### Validation with Zod
Where possible, API responses are validated using Zod schemas to ensure data integrity and provide clear error messages when the data doesn't match the expected format.

## Example Usage

```typescript
import { useQuery } from '@tanstack/react-query';
import { getProducts } from '@/services/api/product';

export function ProductList() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts,
  });

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error.message} />;

  return (
    <FlatList
      data={data}
      renderItem={({ item }) => <ProductCard product={item} />}
    />
  );
}
```
