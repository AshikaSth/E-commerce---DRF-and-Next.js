"use client";
import {axiosPublic, axiosAuth} from "@/utils/axiosAuth";


export const registerUser = async (email, username, password) =>{
    try{
        const response = await axiosPublic.post("/register/", {email, username, password})
        return response.data
    }
    catch(err){
        throw err;
    }  
}

export const loginUser = async (email, password) =>{
    try{
        const response = await axiosPublic.post("/login/", {email, password})
        return response.data
    }
    catch(err){
        
        throw err;
    }  
}



export const logoutUser = async () =>{
    try{
        const response = await axiosPublic.post("/logout/")
        return response.data
    }
    catch(err){
        throw err;
    }  
}

export const refreshToken = async () =>{
    try{
        const response = await axiosPublic.post("/refresh/")
        const accessToken=response.data.access
        return accessToken
    }
    catch(err){
        throw err;
    } 
}

export const getUser = async () => {
  try {
    const response = await axiosAuth.get("/user-info/");
    return response.data
  } catch (err) {
    if (err.response?.status === 401) {
      console.warn("User is not authenticated");
      return null;
    }
    throw err;
  }
};

