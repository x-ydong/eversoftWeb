import request from '@/utils/request'
import qs from 'qs'

// 获取拼盘表格数据
export function getTableData(data,size,current) {
    return request({
      url: `/erp/tray-assembly/query?size=${size}&current=${current}`,
      method: 'post',
      data
    })
  }




//查看
export function getTrayAssembly(id) {
  return request({
    url: '/erp/tray-assembly/get?id=' + id,
    method: 'get',
  })
}




// 保存托盘
export function addTrayAssembly(data) {
  return request({
    url: '/erp/tray-assembly/save',
    method: 'post',
    data
  })
}

export default {
}
