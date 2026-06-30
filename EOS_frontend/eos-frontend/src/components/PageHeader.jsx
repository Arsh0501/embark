function PageHeader({
  title,
  subtitle,
}) {
  return (

    <div className="mb-7">

      {/* TITLE */}

      <h1 className="font-serif text-3xl md:text-4xl font-bold text-ink">

        {title}

      </h1>

      {/* SUBTITLE */}

      <p className="text-muted mt-1.5">

        {subtitle}

      </p>

    </div>
  );
}

export default PageHeader;
