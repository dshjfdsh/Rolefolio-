import {useEffect,useState} from 'react'
import {configSchema,presets} from './contracts'
import {z} from 'zod'
import type {Config} from '@/types'

const schema=configSchema.extend({searchKey:z.string()})
const key='rolefolio-model'
const initial:Config={baseURL:presets[0].baseURL,model:presets[0].model,apiKey:'',searchKey:''}
let fallback:Config|undefined
function read(value:string|null){
  if(!value)return undefined
  try{return schema.parse(JSON.parse(value))}catch{return undefined}
}

export function useModelConfig(){
  const [config,set]=useState(initial)
  const [loaded,setLoaded]=useState(false)
  useEffect(()=>{
    let saved:Config|undefined
    try{
      saved=read(localStorage.getItem(key))
      const legacy=read(sessionStorage.getItem(key))
      if(!saved&&legacy){saved=legacy;localStorage.setItem(key,JSON.stringify(legacy))}
      if(legacy)sessionStorage.removeItem(key)
    }catch{/* Use the in-memory configuration if browser storage is unavailable. */}
    set(saved??fallback??initial)
    setLoaded(true)
    function sync(event:StorageEvent){
      if(event.key===key||event.key===null)set(read(event.newValue)??initial)
    }
    window.addEventListener('storage',sync)
    return ()=>window.removeEventListener('storage',sync)
  },[])
  function save(next:Config){
    fallback=next
    set(next)
    try{localStorage.setItem(key,JSON.stringify(next));return true}
    catch{return false}
  }
  return {config,loaded,save}
}
