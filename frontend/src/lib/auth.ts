export const saveTokens = (token: string, refreshToken: string) => {
    localStorage.setItem("token", token);
    localStorage.setItem("refreshToken", refreshToken);
};

export const clearTokens = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
};

export const getToken = () => localStorage.getItem("token");
