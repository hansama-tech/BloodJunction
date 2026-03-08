import React from 'react'

const FaqPage = () => {
  return (
    <main className="min-h-[93vh] ptf_page  pt-10">
      <div className="text-center ">
        <h1 className="text-xl font-bold">
          <span className="text-red-600">FAQ </span>{" "}- Frequently Asked Questions
        </h1>
      </div>
      <div className="grid gap-5 mt-10 text-justify text-xl">
        <div>
          <h3 className='font-bold mb-1'>Q1: What is BloodJunction?</h3>
          <p className=''>A1: BloodJunction is a blood donation platform aimed at connecting donors with recipients and facilitating the blood donation process.</p>
        </div>
        <div>
          <h3 className='font-bold mb-1'>Q2: How does BloodJunction work?</h3>
          <p>A2: BloodJunction allows users to register as blood donors, search for blood donors, find nearby blood banks, and stay updated on blood donation events and news.</p>
        </div>
        <div>
          <h3 className='font-bold mb-1'>Q3: Who can donate blood?</h3>
          <p>A3: Generally, individuals aged 18-65, in good health, and meeting specific eligibility criteria set by blood banks can donate blood.</p>
        </div>
        <div>
          <h3 className='font-bold mb-1'>Q4: How often can I donate blood?</h3>
          <p>A4: Donation frequency varies by blood type and local regulations. In most cases, individuals can donate whole blood every 8-12 weeks.</p>
        </div>
        <div>
          <h3 className='font-bold mb-1'>Q5: Is blood donation safe?</h3>
          <p>A5: Yes, blood donation is safe when performed at licensed blood donation centers by trained healthcare professionals.</p>
        </div>
        <div>
          <h3 className='font-bold mb-1'>Q6: How can I request blood on BloodJunction?</h3>
          <p>A6: Users can request blood by filling out a request form on the website, specifying the blood type and quantity needed, along with contact information.</p>
        </div>
        <div>
          <h3 className='font-bold mb-1'>Q7: How soon can I expect a response to my blood request?</h3>
          <p>A7: Response times may vary depending on donor availability and location. We strive to connect users with potential donors as quickly as possible.</p>
        </div>
        <div>
          <h3 className='font-bold mb-1'>Q8: How do I find nearby blood banks on BloodJunction?</h3>
          <p>A8: Users can use the search function on the website to find nearby blood banks based on location.</p>
        </div>
        <div>
          <h3 className='font-bold mb-1'>Q9: What services do blood banks offer?</h3>
          <p>A9: Blood banks collect, test, process, and store blood donations. They also provide blood products for transfusion to patients in need.</p>
        </div>
        <div>
          <h3 className='font-bold mb-1'>Q10: Where can I find news related to blood donation?</h3>
          <p>A10: The website features a dedicated section for news articles, blog posts, and updates related to blood donation, health, and community initiatives.</p>
        </div>
      </div>
    </main>
  )
}

export default FaqPage