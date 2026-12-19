const STORAGE_KEY = "userData";

// Save game count
export const setStoredUserData = (
  username: string,
  avatar: string,
): void => {
  if (typeof window === "undefined") return; // SSR sanity check
  const data = {
    username,
    avatar,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};


export const getStoredUserData = (
  setUsername: (value: string) => void,
  setAvatar: (value: string) => void,
) => {
  if (typeof window === "undefined") return 5; // SSR sanity check
  const res = localStorage.getItem(STORAGE_KEY);

  if (!res) return;

  const data = JSON.parse(res);

  setUsername(data.username);
  setAvatar(data.avatar);
};
