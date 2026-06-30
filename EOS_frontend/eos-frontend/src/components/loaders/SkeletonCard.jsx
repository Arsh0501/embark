function SkeletonCard() {
  return (
    <div className="bg-surface rounded-2xl p-7 border border-line shadow-sm animate-pulse">

      <div className="h-4 w-28 bg-elevated rounded-full"></div>

      <div className="h-10 w-36 bg-elevated rounded-full mt-6"></div>

      <div className="h-4 w-24 bg-elevated rounded-full mt-6"></div>

    </div>
  );
}

export default SkeletonCard;