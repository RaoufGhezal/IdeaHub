import Image from "next/image";

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Image
        src={
          onDark
            ? "/cscc-mark-blue-white-trim.webp"
            : "/cscc-mark-blue-black-trim.webp"
        }
        alt=""
        width={26}
        height={22}
        className="shrink-0"
      />
      <span className="inline-flex items-baseline text-lg font-extrabold tracking-tight">
        Idea
        <span className="font-display text-[1.45rem] font-normal italic">
          Hub
        </span>
      </span>
    </span>
  );
}
