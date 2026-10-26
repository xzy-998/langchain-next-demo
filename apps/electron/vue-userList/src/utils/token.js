// 存储数据
export const setItem=(key,value) =>{
    if(typeof value==='object'){
        value = JSON.stringify(value);
    }
    window.localStorage.setItem(key,value);
}

// 获取数据
export const getItem=(token) =>{
    const data=window.localStorage.getItem(token)
    try{
        return JSON.parse(data)
    }catch(e){
        return data;
    }
}

// 删除数据
export const removeItem=(token) =>{
 window.localStorage.removeItem(token)   
}