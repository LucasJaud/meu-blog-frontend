import { useParams } from "react-router-dom";

export function ArticlePage() {
  const { slug } = useParams();

  return <h1 className="text-3xl font-bold">Postagem: {slug}</h1>;
}