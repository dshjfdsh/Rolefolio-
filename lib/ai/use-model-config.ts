import {useEffect,useState} from 'react'
import {configSchema,presets} from './contracts'
import {z} from 'zod'
import type {Config} from '@/types'

const schema=configSchema.extend({searchKey:z.string()})
const initial:Config={baseURL:presets[0].baseURL,model:presets[0].model,apiKey:'',searchKey:''}
export function useModelConfig(){
  const [config,set]=useState(initial)
  useEffect(()=>{
    try{
      const value=sessionStorage.getItem('rolefolio-model')
      if(value)set(schema.parse(JSON.parse(value)))
    }catch{/* An unavailable or invalid session uses the default preset. */}
  },[])
  function save(next:Config){
    set(next)
    try{sessionStorage.setItem('rolefolio-model',JSON.stringify(next));return true}
    catch{return false}
  }
  return {config,save}
}
