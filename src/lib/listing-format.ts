export const getRatingLabel = (rating: number) => {
  // New listings start unrated until guests review them.
  if (!rating) return "New";
  if (rating >= 4.5) return "Excellent";
  if (rating >= 4.0) return "Very Good";
  if (rating >= 3.5) return "Good";
  if (rating >= 3.0) return "Pleasant";
  return "Fair";
};

export const formatReviewCount = (count: number) =>
  count === 0 ? "No reviews yet" : `${count.toLocaleString()} review${count === 1 ? "" : "s"}`;
