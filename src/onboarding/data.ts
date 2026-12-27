import { unsplash } from "@/lib/unsplash";

// All images are free Unsplash photos hotlinked from images.unsplash.com.
const style = (id: string) => unsplash(id, 440, 380);
const fabric = (id: string) => unsplash(id, 240, 240);
const thumb = (id: string) => unsplash(id, 220, 170);

export const photos = {
  hero: unsplash("photo-1715559522419-db7face19c1c", 900, 1100),
  rack: unsplash("photo-1540221652346-e5dd6b50f3e7", 900, 260),
};

export const styles = [
  {
    id: "casual",
    label: "Casual",
    image: style("photo-1615233500570-c5d7576b4262"),
  },
  {
    id: "minimal",
    label: "Minimal",
    image: style("photo-1785333175546-1bcefb03ac28"),
  },
  {
    id: "streetwear",
    label: "Streetwear",
    image: style("photo-1628423135507-cc120a19adfc"),
  },
  {
    id: "classic",
    label: "Classic",
    image: style("photo-1748785826604-a7dcda2ccc7c"),
  },
  {
    id: "sporty",
    label: "Sporty",
    image: style("photo-1641956188004-b9d13e8dc48a"),
  },
  {
    id: "boho",
    label: "Boho",
    image: style("photo-1567541597957-cc11577236ca"),
  },
];

export const fabrics = [
  {
    id: "ivory",
    label: "Ivory",
    image: fabric("photo-1643313260651-9c335822ecde"),
  },
  {
    id: "black",
    label: "Black",
    image: fabric("photo-1618022325802-7e5e732d97a1"),
  },
  {
    id: "brown",
    label: "Brown",
    image: fabric("photo-1591195854242-8804547cdcab"),
  },
  {
    id: "blue",
    label: "Blue",
    image: fabric("photo-1631112230741-446762ee05ac"),
  },
  {
    id: "sage",
    label: "Sage",
    image: fabric("photo-1643313262988-cdc5f50c6019"),
  },
  {
    id: "pink",
    label: "Pink",
    image: fabric("photo-1764437835720-b6e28a22142f"),
  },
  {
    id: "lilac",
    label: "Lilac",
    image: fabric("photo-1764437835882-19c6e06776bc"),
  },
  {
    id: "red",
    label: "Red",
    image: fabric("photo-1584371632528-60e154034672"),
  },
  {
    id: "gray",
    label: "Gray",
    image: fabric("photo-1699245111017-658557db0abb"),
  },
];

export const occasions = [
  {
    id: "everyday",
    label: "Everyday",
    image: thumb("photo-1572442388796-11668a67e53d"),
  },
  {
    id: "work",
    label: "Work",
    image: thumb("photo-1691480150204-66dd1eb77391"),
  },
  {
    id: "date-night",
    label: "Date night",
    image: thumb("photo-1770757685000-c80e45122986"),
  },
  {
    id: "travel",
    label: "Travel",
    image: thumb("photo-1639597784674-431b34cec7a8"),
  },
  {
    id: "parties",
    label: "Parties",
    image: thumb("photo-1596807996397-5d9529d23ce3"),
  },
  {
    id: "active",
    label: "Active",
    image: thumb("photo-1625860191460-10a66c7384fb"),
  },
];
