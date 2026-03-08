"use client";
import axios from "axios";
import { count } from "console";
import React, { useEffect, useState } from "react";

const Dashboard = () => {
  const [count, setCount] = useState<any>();

  const blogCount = async () => {
    try {
      const data = await axios.get("/api/stats");
      setCount(data.data.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    blogCount();
  }, []);

  return (
    <main>
      <h2 className="mb-10 text-2xl text-center">Analysis</h2>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4 md:gap-4">
        <div className="border box_shadow grid gap-2  rounded-md p-5 md:p-10 text-center">
          <h3 className=" text-4xl">
            {count?.totalUser < 10 ? `0${count?.totalUser}` : count?.totalUser}
          </h3>
          <h2 className=" ">Total User</h2>
        </div>
        <div className="border box_shadow p-1 grid gap-2  rounded-md md:p-10 text-center">
          <div className=" grid-cols-2 gap-2 flex justify-center items-center flex-wrap">
            <h3 className=" text-2xl box_shadow rounded-sm p-1 border w-fit h-fit  ">
              {count?.totalBloodBank < 10
                ? `0${count?.totalBloodBank}`
                : count?.totalBloodBank}
            </h3>
            <h3 className=" text-2xl box_shadow rounded-sm p-1 border w-fit h-fit  text-green-600">
              {count?.totalApproveBloodBank < 10
                ? `0${count?.totalApproveBloodBank}`
                : count?.totalApproveBloodBank}
            </h3>
            <h3 className=" text-2xl box_shadow rounded-sm p-1 border w-fit h-fit  text-yellow-500">
              {count?.totalPendingBloodBank < 10
                ? `0${count?.totalPendingBloodBank}`
                : count?.totalPendingBloodBank}
            </h3>
            <h3 className=" text-2xl box_shadow rounded-sm p-1 border w-fit h-fit  text-red-600">
              {count?.totalRejectedBloodBank < 10
                ? `0${count?.totalRejectedBloodBank}`
                : count?.totalRejectedBloodBank}
            </h3>
          </div>
          <h2 className=" ">Total BloodBank</h2>
        </div>
        <div className="border box_shadow grid gap-2  rounded-md p-5 md:p-10 text-center">
          <h3 className=" text-4xl">
            {count?.totalBloodDonors < 10
              ? `0${count?.totalBloodDonors}`
              : count?.totalBloodDonors}
          </h3>
          <h2 className=" ">Total Blood Donar</h2>
        </div>
        <div className="border box_shadow grid gap-2  rounded-md p-5 md:p-10 text-center">
          <h3 className=" text-4xl">
            {count?.totalBloodRequest < 10
              ? `0${count?.totalBloodRequest}`
              : count?.totalBloodRequest}
          </h3>
          <h2 className="">Total Blood Requist</h2>
        </div>
        <div className="border box_shadow grid gap-2  rounded-md p-5 md:p-10 text-center">
          <h3 className=" text-4xl">
            0
            {/* {count?.totalBlogs<10?`0${count?.totalBlogs}`:count?.totalBlogs} */}
          </h3>
          <h2 className=" text-wrap">Total Doner (donation)</h2>
        </div>
        <div className="border box_shadow p-1 grid gap-2  rounded-md md:p-10 text-center">
          <div className=" grid-cols-2 gap-2 flex justify-center items-center flex-wrap">
            <h3 className=" text-2xl box_shadow rounded-sm p-1 border w-fit h-fit  ">
              {count?.totalEvent < 10
                ? `0${count?.totalEvent}`
                : count?.totalEvent}
            </h3>
            <h3 className=" text-2xl box_shadow rounded-sm p-1 border w-fit h-fit  text-green-600">
              {count?.totalApproveEvent < 10
                ? `0${count?.totalApproveEvent}`
                : count?.totalApproveEvent}
            </h3>
            <h3 className=" text-2xl box_shadow rounded-sm p-1 border w-fit h-fit  text-yellow-500">
              {count?.totalPendingEvent < 10
                ? `0${count?.totalPendingEvent}`
                : count?.totalPendingEvent}
            </h3>
            <h3 className=" text-2xl box_shadow rounded-sm p-1 border w-fit h-fit  text-red-600">
              {count?.totalRejectedEvent < 10
                ? `0${count?.totalRejectedEvent}`
                : count?.totalRejectedEvent}
            </h3>
          </div>
          <h2 className=" ">Total Event</h2>
        </div>
        <div className="border box_shadow p-1 grid gap-2  rounded-md md:p-10 text-center">
          <div className=" grid-cols-2 gap-2 flex justify-center items-center flex-wrap">
            <h3 className=" text-2xl box_shadow rounded-sm p-1 border w-fit h-fit  ">
              {count?.totalBlogs < 10
                ? `0${count?.totalBlogs}`
                : count?.totalBlogs}
            </h3>
            <h3 className=" text-2xl box_shadow rounded-sm p-1 border w-fit h-fit  text-green-600">
              {count?.totalApproveBlogs < 10
                ? `0${count?.totalApproveBlogs}`
                : count?.totalApproveBlogs}
            </h3>
            <h3 className=" text-2xl box_shadow rounded-sm p-1 border w-fit h-fit  text-yellow-500">
              {count?.totalPendingBlogs < 10
                ? `0${count?.totalPendingBlogs}`
                : count?.totalPendingBlogs}
            </h3>
            <h3 className=" text-2xl box_shadow rounded-sm p-1 border w-fit h-fit  text-red-600">
              {count?.totalRejectedBlogs < 10
                ? `0${count?.totalRejectedBlogs}`
                : count?.totalRejectedBlogs}
            </h3>
          </div>
          <h2 className=" ">Total Blogs</h2>
        </div>
        <div className="border box_shadow p-1 grid gap-2  rounded-md md:p-10 text-center">
          <div className=" grid-cols-2 gap-2 flex justify-center items-center flex-wrap">
            <h3 className=" text-2xl box_shadow rounded-sm p-1 border w-fit h-fit  ">
              {count?.totalNews < 10
                ? `0${count?.totalNews}`
                : count?.totalNews}
            </h3>
            <h3 className=" text-2xl box_shadow rounded-sm p-1 border w-fit h-fit  text-green-600">
              {count?.totalApproveNews < 10
                ? `0${count?.totalApproveNews}`
                : count?.totalApproveNews}
            </h3>
            <h3 className=" text-2xl box_shadow rounded-sm p-1 border w-fit h-fit  text-yellow-500">
              {count?.totalPendingNews < 10
                ? `0${count?.totalPendingNews}`
                : count?.totalPendingNews}
            </h3>
            <h3 className=" text-2xl box_shadow rounded-sm p-1 border w-fit h-fit  text-red-600">
              {count?.totalRejectedNews < 10
                ? `0${count?.totalRejectedNews}`
                : count?.totalRejectedNews}
            </h3>
          </div>
          <h2 className=" ">Total News</h2>
        </div>
      </div>
    </main>
  );
};

export default Dashboard;
