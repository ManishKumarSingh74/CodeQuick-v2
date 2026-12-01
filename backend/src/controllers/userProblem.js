const {getLanguageById,submitBatch,submitToken} = require('../utils/problemUtility') 
const Problem = require("../models/problem")
const Submission = require("../models/submissions")
const User = require('../models/user')
const { generateProblemWithGemini } = require("../utils/aiProblemGenerator")

const createProblem =async (req,res)=>{

     const {title,description,difficulty,tags,
        visibleTestCases,hiddenTestCases,startCode,
        referenceSolution, problemCreator
    } = req.body;
    

    try{

        for(const {language,completeCode} of referenceSolution){

            const languageId = getLanguageById(language);

            if (!visibleTestCases || visibleTestCases.length === 0) {
    return res.status(400).send("Visible testcases are required");
}

const submissions = visibleTestCases.map(testcase => ({
    source_code: completeCode,
    language_id: languageId,
    stdin: testcase.input,
    expected_output: testcase.output
}));

        

        const submitResult = await submitBatch(submissions);
        
        const resultToken = submitResult.map((value)=> value.token);
        // console.log(resultToken)
        let description={};
        const testResult = await submitToken(resultToken);
        
         for(const test of testResult){
            if(test.status_id!=3){
                const errDetail = test.compile_output || test.stderr || test.message || test.status?.description || "Execution failed";
                const statusDesc = test.status?.description || "Test Failed";
                return res.status(400).json({
                  message: `Reference solution for ${language} failed (${statusDesc}):\n${errDetail}`,
                  error: errDetail,
                  language,
                  status: statusDesc
                });
            }
         }
        }

        const userProblem = await Problem.create({
            ...req.body,
            problemCreator:req.result._id
        })

      res.status(201).send("Problem Saved Successfully");

    }
    catch(err){
        res.status(400).send("Error : "+err)
    }

}

const updateProblem = async(req,res)=>{
    const {id} = req.params

    const {title,description,difficulty,tags,
    visibleTestCases,hiddenTestCases,startCode,
    referenceSolution, problemCreator
   } = req.body;

    try{
        if(!id){
            return res.status(400).send("Missing ID Field");
        }
        const DsaProblem =  await Problem.findById(id);

        if(!DsaProblem)
        {
            return res.status(404).send("ID is not persent in server");
        }

        for(const {language,completeCode} of referenceSolution){
         

      // source_code:
      // language_id:
      // stdin: 
      // expectedOutput:

      const languageId = getLanguageById(language);
        
      // I am creating Batch submission
      const submissions = visibleTestCases.map((testcase)=>({
          source_code:completeCode,
          language_id: languageId,
          stdin: testcase.input,
          expected_output: testcase.output
      }));


      const submitResult = await submitBatch(submissions);
      // console.log(submitResult);

      const resultToken = submitResult.map((value)=> value.token);

      // ["db54881d-bcf5-4c7b-a2e3-d33fe7e25de7","ecc52a9b-ea80-4a00-ad50-4ab6cc3bb2a1","1b35ec3b-5776-48ef-b646-d5522bdeb2cc"]
      
     const testResult = await submitToken(resultToken);

    //  console.log(testResult);

     for(const test of testResult){
      if(test.status_id!=3){
       return res.status(400).send("Error Occured");
      }
     }

     const newProblem = await Problem.findByIdAndUpdate(id , {...req.body}, {runValidators:true, new:true});
   
     res.status(200).send(newProblem);

}
        
    }
    catch(err){
        res.status(500).send("Error : "+err)
    }
}

const deleteProblem = async(req,res)=>{

  const {id} = req.params;
  try{
     
    if(!id)
      return res.status(400).send("ID is Missing");

   const deletedProblem = await Problem.findByIdAndDelete(id);

   if(!deletedProblem)
    return res.status(404).send("Problem is Missing");


   res.status(200).send("Successfully Deleted");
  }
  catch(err){
     
    res.status(500).send("Error: "+err);
  }
}

const getProblemById = async(req,res)=>{

  const {id} = req.params;
  try{
     
    if(!id)
      return res.status(400).send("ID is Missing");

    const getProblem = await Problem.findById(id).select('_id title description difficulty tags visibleTestCases startCode referenceSolution hiddenTestCases');
   
   if(!getProblem)
    return res.status(404).send("Problem is Missing");


   res.status(200).send(getProblem);
  }
  catch(err){
    res.status(500).send("Error: "+err);
  }
}

const getAllProblem = async(req,res)=>{

  try{
     
    const getProblem = await Problem.find({}).select('_id title difficulty tags');

   if(getProblem.length==0)
    return res.status(404).send("Problem is Missing");

   res.status(200).send(getProblem);
  }
  catch(err){
    res.status(500).send("Error: "+err);
  }
}

const submittedProblem = async(req,res)=>{

  try{
     
    const userId = req.result._id;
    const problemId = req.params.pid;

  const ans = await Submission.find({userId,problemId});
  
  if(ans.length==0){
   return res.status(200).send([]);
  }
  return res.status(200).send(ans);

  }
  catch(err){
     res.status(500).send("Internal Server Error");
  }
}

const solvedAllProblembyUser =  async(req,res)=>{
    try{
       
      const userId = req.result._id;

      const user =  await User.findById(userId).populate({
        path:"problemSolved",
        select:"_id title difficulty tags"
      });
      
      res.status(200).send(user.problemSolved);

    }
    catch(err){
      res.status(500).send("Server Error");
    }
}

const generateAiProblem = async (req, res) => {
  const { description } = req.body;
  if (!description || description.trim() === "") {
    return res.status(400).json({ message: "Problem description or prompt is required" });
  }

  try {
    const generatedProblem = await generateProblemWithGemini(description);
    return res.status(200).json(generatedProblem);
  } catch (err) {
    console.error("AI Problem Generation Error:", err);
    return res.status(500).json({ message: err.message || "Failed to generate problem with AI" });
  }
};

module.exports = {
  createProblem,
  updateProblem,
  deleteProblem,
  getProblemById,
  getAllProblem,
  submittedProblem,
  solvedAllProblembyUser,
  generateAiProblem
};