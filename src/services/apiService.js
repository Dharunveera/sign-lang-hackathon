/**
 * Fetches sign-language words for a given YouTube video ID
 * from the FastAPI backend.
 *
 * @param {string} videoId The extracted 11-character YouTube video ID
 * @returns {Promise<string[]>} An array of lowercase words
 * @throws {Error} If the API call fails or returns an error message
 */
export async function fetchSignWords(videoId) {
  try {
    const response = await fetch("http://localhost:8000/extract-sign-words", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ video_id: videoId }),
    });

    const data = await response.json();

    if (!response.ok) {
        // Backend returns error details in `detail` field
        throw new Error(data.detail || "Failed to fetch translation");
    }

    return data.words;
  } catch (error) {
    console.error("apiService error:", error);
    // If it's a TypeError (e.g. server down / CORS failed), present a user-friendly message
    if (error instanceof TypeError) {
        throw new Error("Cannot connect to backend server. Make sure it is running on port 8000.");
    }
    throw error;
  }
}
