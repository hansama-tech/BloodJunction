import axios from "axios";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Loader } from "lucide-react";

const BloodList = () => {
  const bloodcat = ["A-", "A+", "AB-", "AB+", "B-", "B+", "O-", "O+"];
  const [count, setCount] = useState<any>();
  const [loader, setLoader] = useState(false);

  const blogCount = async () => {
    setLoader(true);
    try {
      const data = await axios.get("/api/stats");
      setCount(data.data.data);
    } catch (err) {
      console.log(err);
    }finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    blogCount();
  }, []);
  return (
    <>
      <div className="third_bg">
        <div className=" flex flex-wrap gap-5 md:gap-10  justify-evenly ">
          {/* {bloodcat.map((e) => ( */}
          <Link
            href={`/bloodgroup?blood=${encodeURIComponent("A-")}`}
            className=" flex flex-col justify-center gap-0 h-[100px] w-[100px] md:h-[120px] md:w-[120px] items-center bg-red-600 text-center rounded-[50%]  text-white hover:bg-white hover:text-red-600 hover:border "
          >
            <h1 className="text-4xl  ">A-</h1>
            <span className="text-xl">{loader?<Loader className="animate-spin text-white h-full items-center " />:(count?.bloodGroupAN)}</span>
          </Link>
          <Link
            href={`/bloodgroup?blood=${encodeURIComponent("A+")}`}
            className="flex flex-col justify-center gap-0 h-[100px] w-[100px] md:h-[120px] md:w-[120px] items-center bg-red-600 text-center rounded-[50%]  text-white hover:bg-white hover:text-red-600 hover:border "
          >
            <h1 className="text-4xl  ">A+</h1>
            <span className="text-xl">{loader?<Loader className="animate-spin text-white h-full items-center " />:(count?.bloodGroupAP)}</span>
          </Link>
          <Link
            href={`/bloodgroup?blood=${encodeURIComponent("AB-")}`}
            className=" flex flex-col justify-center gap-0 h-[100px] w-[100px] md:h-[120px] md:w-[120px] items-center bg-red-600 text-center rounded-[50%]  text-white hover:bg-white hover:text-red-600 hover:border "
          >
            <h1 className="text-4xl  ">AB-</h1>
            <span className="text-xl">{loader?<Loader className="animate-spin text-white h-full items-center " />:(count?.bloodGroupABN)}</span>
            
          </Link>
          <Link
            href={`/bloodgroup?blood=${encodeURIComponent("AB+")}`}
            className=" flex flex-col justify-center gap-0 h-[100px] w-[100px] md:h-[120px] md:w-[120px] items-center bg-red-600 text-center rounded-[50%]  text-white hover:bg-white hover:text-red-600 hover:border "
          >
            <h1 className="text-4xl  ">AB+</h1>
            <span className="text-xl">{loader?<Loader className="animate-spin text-white h-full items-center " />:(count?.bloodGroupABP)}</span>
          </Link>
          <Link
            href={`/bloodgroup?blood=${encodeURIComponent("B-")}`}
            className=" flex flex-col justify-center gap-0 h-[100px] w-[100px] md:h-[120px] md:w-[120px] items-center bg-red-600 text-center rounded-[50%]  text-white hover:bg-white hover:text-red-600 hover:border "
          >
            <h1 className="text-4xl  ">B-</h1>
            <span className="text-xl">{loader?<Loader className="animate-spin text-white h-full items-center " />:(count?.bloodGroupBN)}</span>
          </Link>
          <Link
            href={`/bloodgroup?blood=${encodeURIComponent("B+")}`}
            className=" flex flex-col justify-center gap-0 h-[100px] w-[100px] md:h-[120px] md:w-[120px] items-center bg-red-600 text-center rounded-[50%]  text-white hover:bg-white hover:text-red-600 hover:border "
          >
            <h1 className="text-4xl  ">B+</h1>
            <span className="text-xl">{loader?<Loader className="animate-spin text-white h-full items-center " />:(count?.bloodGroupBP)}</span>
          </Link>
          <Link
            href={`/bloodgroup?blood=${encodeURIComponent("O-")}`}
            className=" flex flex-col justify-center gap-0 h-[100px] w-[100px] md:h-[120px] md:w-[120px] items-center bg-red-600 text-center rounded-[50%] text-white hover:bg-white hover:text-red-600 hover:border "
          >
            <h1 className="text-4xl  ">O-</h1>
            <span className="text-xl">{loader?<Loader className="animate-spin text-white h-full items-center " />:(count?.bloodGroupON)}</span>
          </Link>
          <Link
            href={`/bloodgroup?blood=${encodeURIComponent("O+")}`}
            className=" flex flex-col justify-center gap-0 h-[100px] w-[100px] md:h-[120px] md:w-[120px] items-center bg-red-600 text-center rounded-[50%]  text-white hover:bg-white hover:text-red-600 hover:border "
          >
            <h1 className="text-4xl  ">O+</h1>
            <span className="text-xl">{loader?<Loader className="animate-spin text-white h-full items-center " />:(count?.bloodGroupOP)}</span>
          </Link>
          {/* ))} */}
        </div>
        <div className="text-center mt-10 ">
          <Link
            className="border-b-red-700 text-red-700 font-bold text-xl"
            href={""}
          >
            All Blood Group List
          </Link>
        </div>
      </div>
    </>
  );
};

export default BloodList;
