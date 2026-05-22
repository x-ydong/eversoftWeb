import request from '@/utils/request'
import qs from 'qs'

// 获取托盘表格数据
export function getTableData(data,size,current) {
    return request({
      url: `/erp/tray/query?size=${size}&current=${current}`,
      method: 'post',
      data
    })
  }


//托盘类型
export function getTrayTypes() {
  return request({
    url: '/acl/combo/trayType',
    method: 'get',
  })
}
//查看
export function getTray(id) {
  return request({
    url: '/erp/tray/get?id=' + id,
    method: 'get',
  })
}

// 新建托盘
export function addTray(data) {
  return request({
    url: '/erp/tray/save',
    method: 'post',
    data
  })
}

export default {
}
