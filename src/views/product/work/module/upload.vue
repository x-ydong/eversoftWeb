<template>
  <el-dialog class="archive_select" append-to-body :close-on-click-modal="false" :before-close="beforeClose"
    :visible.sync="dialogVisible" width="700px">
    <div class="file_box">
      <div class="title_info inlineBlock">
        <div class="info_item">{{ workSheet.module == 'pricing' ? '核价单号' : '工单号' }}: {{ " " + workSheet.code }}</div>
        <div class="info_item">成品名称: {{ " " + workSheet.prodName }}</div>
        <div class="info_item">客户: {{ " " + workSheet.customerName }}</div>
      </div>
      <el-popover v-model="isShow" :disabled="formState" placement="bottom" width="200" trigger="click" @show="showPopover" >
        <el-select v-model="form.type" clearable placeholder="请选择文件类型">
          <el-option v-for="item in fileTypes" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <!-- 订单 -->
        <el-select v-model="form.partId" clearable placeholder="部件" v-if="workSheet.module !== 'pricing'">
          <el-option v-for="item in workSheet.parts" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
        <!-- 核报价 -->
        <el-select v-model="form.resourceDetailsId" clearable placeholder="部件" v-if="workSheet.module == 'pricing'">
          <el-option v-for="item in workSheet.parts" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
        <el-upload class="file_upload" :action="baseUrl + upLoadUrl" :file-list="fileList" :headers="headers"
          :show-file-list="false" :before-upload="beforeAvatarUpload" :on-success="uploadSuccess"
          :on-error="uploadError" :data="form" name="multipartFile">
          <el-button class="filter-item" size="mini" :loading="importLoading" type="info" icon="el-icon-upload2">选择文件
          </el-button>
        </el-upload>
        <el-button :slot="!formState ? 'reference' : ''" size="mini">上传</el-button>
      </el-popover>

      <div class="file_table">
        <el-table border highlight-current-row :data="tableList" style="width: 100%">
          <el-table-column prop="type" label="文件类型" />
          <el-table-column prop="partName" label="部件名称" />
          <el-table-column prop="name" label="文件名" show-overflow-tooltip />
          <el-table-column prop="size" label="文件大小" />
          <el-table-column prop="gmtCreate" label="上传时间" show-overflow-tooltip />
          <el-table-column prop="uploadMan" label="上传人" />
          <el-table-column label="操作">
            <template slot-scope="scope">
              <el-button type="text" size="mini" @click="download(scope.row)">下载</el-button>
              <el-popconfirm title="确定删除吗？" @confirm="del(scope.row.id)">
                <el-button slot="reference" type="text" size="mini" :disabled="formState">删除</el-button>
              </el-popconfirm>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination :hide-on-single-page="singlePage" small layout="prev, pager, next" :total="total"
          :page-size.sync="query.size" :current-page.sync="query.current" @current-change="pageChange" />
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="dialogVisible = false">关闭</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { downloadFile, parseTime } from '@/utils/index'
import { EnumToArray } from '@/utils/common-function'
import { queryFileType } from '@/api/enum'
import workOption from '@/api/production/workSheet'
import { initData } from '@/api/data'
import { getToken } from '@/utils/auth'
import axios from 'axios'
export default {
  name: 'FileList',
  props: {
    workSheet: {
      type: Object
    }
  },
  data() {
    return {
      fileId: null,
      factoryId: sessionStorage.getItem('factoryId'),
      baseUrl: process.env.NODE_ENV === 'development' ? process.env.VUE_APP_BASE_API : window.BASE_URL,
      query: {
        current: 1,
        size: 6
      },
      form: {
        type: null,
        workId: '',
        partId: '',
        //核报价
        resourceId: '',
        resourceDetailsId: ''
      },
      fileTypes: [],
      fileList: [],
      tableList: [],
      dialogVisible: false,
      selectedRow: {},
      total: null,
      importLoading: false,
      singlePage: false,
      isShow: false
    }
  },

  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem('dbName')
      }
    },
    upLoadUrl() {
      return this.workSheet.module == 'pricing' ? '/erp/pricing/upload' : '/mes/work/upload'
    },
    formState() {
      if (this.workSheet.part && (this.workSheet.parts[0].formState == "FINISHED" || this.workSheet.parts[0].formState == "SUBMITTED")) {
        return true
      } else {
        return false
      }
    }
  },
  created() {
    // console.log(this.workSheet)
  },
  methods: {
    // 上传失败
    uploadError(error) {
      if (error) {
        setTimeout(() => {
          this.isShow = false
          this.importLoading = false
          this.$message.error('发生一些未知的错误...请稍后重试')
        }, 300)
      }
    },

    beforeAvatarUpload(file) {
      const fileName = file.name.substring(file.name.lastIndexOf('.') + 1)
      if (this.form.type == 'TIFF' || this.form.type == 'PPF' || this.form.type == 'PDF') {
        if (fileName.toUpperCase() != this.form.type) {
          this.$message.error('文件类型不一致')
          return false
        }
      }

      if (this.form.type === null || this.form.type === '') {
        this.$message.error('请选择类型')
        return false
      }
      if (this.workSheet.module == 'pricing') {
        if (this.form.resourceDetailsId === null || this.form.resourceDetailsId === '') {
          this.$message.error('请选择部件')
          return false
        }
      } else {
        if (this.form.partId === null || this.form.partId === '') {
          this.$message.error('请选择部件')
          return false
        }
      }

      this.importLoading = true
    },

    clearForm() {
      this.form.type = ''
      this.form.partId = ''

      //核报价
      this.form.resourceId = ''
      this.form.resourceDetailsId = ''
    },

    // 上传成功后
    async uploadSuccess(res, file, fileList) {
      if (res.success) {
        this.$message.success('上传成功！')
      } else {
        this.$message.error('发生未知错误或服务器未连接，请稍后重试')
      }
      this.fileList = []
      this.importLoading = false
      this.isShow = false
      this.clearForm()
      const result = await this.getFileList()
      /* let params={
          id:result[0].partId,
          factoryId:this.factoryId
        }
        axios
        .get(this.HYBRID_API+"/AutoCreate", {params:params})
        .then((res) => {
          if (!res.data.success) {
            this.$message.warning('创建Hybrid文件夹失败')
          }
        })
        .catch(() => {
          this.$message.error("发生未知错误或服务器未连接，请稍后重试");
          this.$layer.close(this.layerid);
        }); */
      // } else {
      // this.$message.error('导入失败')
      this.importLoading = false
      this.isShow = false
      // }
    },

    download(row) {
      const str = row.name
      const name = row.name.substring(0, str.lastIndexOf('.'))
      const suffix = row.name.substring(str.lastIndexOf('.') + 1, str.length)
      this.downloadFun(row.path, name, suffix)
    },

    downloadFun(href, name, suffix) {
      if (href == '') {
        this.$message.warning('下载地址异常')
        return
      }
      const link = document.createElement('a')
      link.style.display = 'none'
      link.href = href
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    },

    del(id) {



      if (this.workSheet.module == 'pricing') {
        workOption.delFilePrice(id).then(res => {
          if (res.success) {
            this.getFileList()
          }
        })
      } else {
        workOption.delFile(id).then(res => {
          if (res.success) {
            this.getFileList()
          }
        })
      }
    },

    showPopover() {




      if (this.workSheet.module == 'pricing') {
        this.form.resourceId = this.workSheet.workId
      } else {
        this.form.workId = this.workSheet.workId
      }
    },

    getFileList() {
      if (this.workSheet.module == 'pricing') {
        // 核报价
        return new Promise((resolve, reject) => {
          workOption.fileListPrice(this.workSheet.workId).then(res => {
            if (res.success) {
              const tableData = res.data.content
              console.log(res.data.content, 'res.data.content')
              this.tableList = tableData
              resolve(tableData)
              // this.fileId=res.data.content[0].id
              if (this.tableList.length <= 1) {
                this.singlePage = true
              }
            }
          })
        })
      } else {
        // 工单
        return new Promise((resolve, reject) => {
          workOption.fileList(this.workSheet.workId).then(res => {
            if (res.success) {
              // let tableData=res.data.content.filter(item=>{return item.partName==this.workSheet.partName})

              const tableData = res.data.content
              console.log(res.data.content, 'res.data.content')
              this.tableList = tableData
              resolve(tableData)
              // this.fileId=res.data.content[0].id
              if (this.tableList.length <= 1) {
                this.singlePage = true
              }
            }
          })
        })
      }

    },

    getFileType() {
      queryFileType().then(res => {
        if (res.success) {
          this.fileTypes = EnumToArray(res.data)
        }
      })
    },

    openDialog() {
      console.log(this.workSheet)
      this.getFileType()
      this.getFileList()
      this.dialogVisible = true
    },

    beforeClose() {
      this.dialogVisible = false
    },

    pageChange(val) {
      this.query.current = val
    }
  }

}
</script>

<style lang="scss" scoped>
.file_box {
  .title_info {
    width: 70%;
    border: 1px solid #dfe6ec;
    justify-content: space-between;

    .info_item {
      padding: 5px;
      display: inline-block;
      margin-right: 15px;
      color: #666;
    }
  }

  .file_table {
    margin-top: 10px;
  }
}
</style>
