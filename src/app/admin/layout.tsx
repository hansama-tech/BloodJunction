"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { Loader } from "lucide-react";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { push } = useRouter();
  const tokanid = Cookies.get("userID");
  const [loder, setLoder] = useState(true);

  useEffect(() => {
    const tokanid = Cookies.get("userID");
    if (tokanid !== "65dc959fc6819657a8777387") {
      push("/");
    }
    if(tokanid === "65dc959fc6819657a8777387"){

      setLoder(false);
    }
  }, []);

  return (
    <>
      {loder ? (
        <div className="min-h-[95vh] flex justify-center items-center w-full p-3 md:p-10">
          <Loader className="animate-spin" />
        </div>
      ) : (
        <>
        { children }
        </>
      )}
    </>
  );
}
