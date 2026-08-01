const express=require('express');
const mongoose=require('mongoose');
const path=require('path');
const bodyparser=require('body-parser');
const bcryptjs=require('bcryptjs');
const app=express();
app.use(bodyparser.urlencoded({extended: false}));
app.use(express.static(path.join(__dirname,'Public')))
mongoose.connect("mongodb://localhost:27017/userAuthDB", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});
const userSchema = new mongoose.Schema({
    name:{type:String,required:true},
    email: {type:String,required:true},
    password:{type:String,required:true},
},{
    timestamps:true,
});
const User = mongoose.model("User", userSchema);
app.get('/',(req,res)=>{
    res.sendFile(__dirname,'/Public/index.html');
})
app.post("/signup", async (req, res) => {
    
    const { name, email, password,c_password } = req.body;
    if(!name && !email && !password && !c_password)return res.json({message:"Please fill all Filled"});
    if(password != c_password)return res.json({message:"Password do not match"});
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        return res.status(400).json({ message: "User already exists. Please log in." });
    }

    const hashpassword=await bcryptjs.hash(password,10);
    const newUser = new User({name, email, password:hashpassword });
    await newUser.save();

    res.status(201).json({ message: "User registered successfully!" });
});

app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
        return res.status(400).json({ message: "User not found. Please sign up." });
    }
     const isMatch = await bcryptjs.compare(password,user.password);
    if (!isMatch) {
        return  res.status(400).json({ message: "Invalid Credentials." });
    }

    res.status(200).json({ message: "Login Successful" });
});
const port=8000;

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
