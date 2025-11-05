import BookCard from "../BookCard";

export default function BookCardExample() {
  return (
    <div className="p-4 space-y-4 bg-background">
      <BookCard
        isbn="9780747532699"
        title="Harry Potter en de Steen der Wijzen"
        author="J.K. Rowling"
        stock={12}
        branch="Amsterdam"
        librisUrl="https://www.libris.nl/boek?authortitle=j-k-rowling/harry-potter-en-de-steen-der-wijzen--9780747532699"
        onSelect={() => console.log("Book selected")}
      />
      <BookCard
        isbn="9789024588800"
        title="De Alchemist"
        author="Paulo Coelho"
        stock={2}
        branch="Rotterdam"
        onSelect={() => console.log("Book selected")}
      />
      <BookCard
        isbn="9789403153254"
        title="Het Diner"
        author="Herman Koch"
        stock={0}
        onSelect={() => console.log("Book selected")}
      />
    </div>
  );
}
