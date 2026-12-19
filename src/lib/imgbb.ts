export const uploadImageToImgBB = async (file: File): Promise<string> => {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

  if (!apiKey || apiKey === "your_imgbb_api_key") {
    throw new Error(
      "ImgBB API key is not configured. Please add NEXT_PUBLIC_IMGBB_API_KEY to .env.local.",
    );
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Failed to upload image to ImgBB.");
  }

  const data = await response.json();

  if (!data?.success || !data?.data?.url) {
    throw new Error(
      data?.error?.message || "Image upload did not return a URL.",
    );
  }

  return data.data.url as string;
};
