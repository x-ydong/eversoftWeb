import request from '@/utils/request'

export const getInfo = (id) => {
  return request({
    url: `mes/work/workView?workId=${id}`,
    method: 'get'
  })
}

// 同步erp物料到料状态
export const getMaterialState = (workCode, partName, workMaterialId) => {
  return request({
    url: `/erp/ipm/materialState?partName=${partName}&workCode=${workCode}&workMaterialId=${workMaterialId}`,
    method: 'get'
  })
}

export const setEdi = () => {
  return request({
    url: `/edi/apis?module=WORK_VIEW`,
    method: 'get'
  })
}
