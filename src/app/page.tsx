import DigitalMenuClient from './DigitalMenuClient';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ table?: string }>;
}) {
  const params = await searchParams;
  const tableId = params.table || '1';
  return <DigitalMenuClient tableId={tableId} />;
}
