import DigitalMenuClient from '../DigitalMenuClient';

export function generateStaticParams() {
  return [
    { tableId: '1' },
    { tableId: '2' },
    { tableId: '3' },
    { tableId: '4' },
    { tableId: '5' },
    { tableId: '6' },
    { tableId: '7' },
    { tableId: '8' },
    { tableId: '9' },
    { tableId: '10' }
  ];
}

export default async function TableMenuPage({
  params,
}: {
  params: Promise<{ tableId: string }>;
}) {
  const { tableId } = await params;
  return <DigitalMenuClient tableId={tableId} />;
}
