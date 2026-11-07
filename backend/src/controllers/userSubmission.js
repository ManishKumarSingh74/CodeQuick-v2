const Problem = require("../models/problem");
const Submission = require("../models/submissions");
const User = require("../models/user");

const {getLanguageById,submitBatch,submitToken} = require("../utils/problemUtility");

const extractErrorMessage = (test) => {
  if (!test) return null;
  return test.compile_output || test.stderr || test.message || test.status?.description || null;
};

const submitCode = async (req,res)=>{
   console.log("Submit Code called");
    
    try{
       const userId = req.result._id;
       const problemId = req.params.id;

       const {code,language} = req.body;

      if(!userId||!code||!problemId||!language)
        return res.status(400).send("Some field missing");

    //    Fetch the problem from database
    if(language==="cpp")
      req.body.language="c++"
       const problem =  await Problem.findById(problemId);
    //    testcases(Hidden)


    const submittedResult = await Submission.create({
          userId,
          problemId,
          code,
          language:req.body.language,
          status:'pending',
          testCasesTotal:problem.hiddenTestCases.length
        })

        console.log(submittedResult);

    //    Judge0 code ko submit karna hai

    const languageId = getLanguageById(req.body.language);
    // console.log("language",languageId);

    const submissions = problem.hiddenTestCases.map((testcase)=>({
        source_code:code,
        language_id: languageId,
        stdin: testcase.input,
        expected_output: testcase.output
    }));


    const submitResult = await submitBatch(submissions);
    console.log(submitResult);
    const resultToken = submitResult.map((value)=> value.token);

    const testResult = await submitToken(resultToken);
    // console.log(testResult);

    // submittedResult ko update karo
    let testCasesPassed = 0;
    let runtime = 0;
    let memory = 0;
    let status = 'accepted';
    let errorMessage = null;


    for(const test of testResult){
        if(test.status_id==3){
           testCasesPassed++;
           runtime = runtime+parseFloat(test.time || 0)
           memory = Math.max(memory,test.memory || 0);
        }else{
          if(test.status_id==4){
            status = 'wrong'
            if (!errorMessage) errorMessage = "Wrong Answer: Output did not match expected output";
          }
          else{
            status = 'error'
            if (!errorMessage) errorMessage = extractErrorMessage(test);
          }
        }
    }


    // Store the result in Database in Submission
    submittedResult.status   = status;
    submittedResult.testCasesPassed = testCasesPassed;
    submittedResult.errorMessage = errorMessage;
    submittedResult.runtime = runtime;
    submittedResult.memory = memory;

    await submittedResult.save();
    
    // ProblemId ko insert karenge userSchema ke problemSolved mein ONLY if status is accepted
    if(status === 'accepted' && !req.result.problemSolved.includes(problemId)){
      req.result.problemSolved.push(problemId);
      await req.result.save();
    }
    res.status(201).json(submittedResult);
       
    }
    catch(err){
      console.error("submitCode error:", err);
      res.status(500).json({ message: "Internal Server Error: " + err.message, error: err.message });
    }

}


const runCode = async(req,res)=>{
    // console.log("Run Code called");
     // 
     try{
      const userId = req.result._id;
      const problemId = req.params.id;
      console.log(problemId);
      const {code,language} = req.body;
      console.log(req.body);
     if(!userId||!code||!problemId||!language)
       return res.status(400).send("Some field missing");

   //    Fetch the problem from database
      const problem =  await Problem.findById(problemId);
   //    testcases(Hidden)
  //  console.log(problem.visibleTestCases);
    if(language==="cpp")
      req.body.language="c++"

   //    Judge0 code ko submit karna hai

   const languageId = getLanguageById(req.body.language);
  console.log("language",languageId);
   const submissions = problem.visibleTestCases.map((testcase)=>({
       source_code:code,
       language_id: languageId,
       stdin: testcase.input,
       expected_output: testcase.output
   }));

   const submitResult = await submitBatch(submissions);
   
   const resultToken = submitResult.map((value)=> value.token);

   const testResult = await submitToken(resultToken);
  //  console.log(testResult);
   let testCasesPassed = 0;
    let runtime = 0;
    let memory = 0;
    let status = true;
    let errorMessage = null;

    for(const test of testResult){
        if(test.status_id==3){
           testCasesPassed++;
           runtime = runtime+parseFloat(test.time || 0);
           memory = Math.max(memory,test.memory || 0);
        }else{
          status = false;
          if(!errorMessage){
            if(test.status_id==4){
              errorMessage = "Wrong Answer: Test case output does not match expected output";
            } else {
              errorMessage = extractErrorMessage(test);
            }
          }
        }
    }

    res.status(200).json({
      success: status,
      testCases: testResult,
      testCasesPassed,
      totalTestCases: testResult.length,
      errorMessage,
      runtime: runtime.toFixed(3),
      memory
    });
   }
   catch(err){
     console.error("runCode error:", err);
     res.status(500).json({ message: "Internal Server Error: " + err.message, error: err.message });
   }
}


module.exports = {submitCode,runCode};