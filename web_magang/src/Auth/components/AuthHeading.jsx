export default function AuthHeading({ title, description }) {
  return (
    <div>
      <h1 className="text-[1.7rem] leading-[1.1] font-extrabold tracking-[-0.03em] sm:text-[2rem]">
        {title}
      </h1>
      {description ? (
        <p className="mt-3 text-[13.5px] leading-relaxed text-moss">{description}</p>
      ) : null}
    </div>
  );
}
