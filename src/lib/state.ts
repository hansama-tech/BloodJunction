import axios from "axios";

export const stateData = async () => {
  try {
    const response = await axios.get(
      "https://locations-next-js.vercel.app/api/search?type=country"
    );
    return response;
  } catch (err) {
    console.log(err);
    return err
  }
};
