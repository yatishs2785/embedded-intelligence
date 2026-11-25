const profileLink = document.getElementById("profile-toggle");
const profileDrawer = document.getElementById("profile-drawer");
profileLink.addEventListener("click", (event) => {
  if (typeof profileDrawer.showModal !== "function") return;
  event.preventDefault();
  profileDrawer.showModal();
});
