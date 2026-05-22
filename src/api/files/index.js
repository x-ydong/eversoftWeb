import request from '@/utils/request'

// 删除文件
export const delFile = (filePath) => {
  return request({
    url: `oss?filePath=${filePath}`,
    method: 'delete'
  })
}

// 上传文件
export const uploadFile = (data) => {
  return request({
    url: `oss/file`,
    method: 'post',
    data
  })
}

// 上传图片
export const uploadImage = (data) => {
  return request({
    url: `oss/jpeg`,
    method: 'post',
    data
  })
}
