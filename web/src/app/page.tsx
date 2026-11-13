import AnimatedCard from "@/components/animated-card";

export default async function Home() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/health`, {cache: 'no-store'});
  const data = await res.json();

  return (
    <><pre>{JSON.stringify(data, null, 2)}</pre><AnimatedCard>
      <h1>Mi primera tarjeta animada</h1>
                <p>Estoy aprendiendo Next.js.</p>
    </AnimatedCard></>
  );
}
