export const getUsers = () =>
  JSON.parse(localStorage.getItem("gatherUsers")) || [];
export const saveUsers = (users) =>
  localStorage.setItem("gatherUsers", JSON.stringify(users));
export const setCurrentUser = (user) =>
  localStorage.setItem("gatherCurrentUser", JSON.stringify(user));
export const getItinerary = () =>
  JSON.parse(localStorage.getItem("gatherItinerary")) || [];
export const saveItinerary = (items) =>
  localStorage.setItem("gatherItinerary", JSON.stringify(items));
