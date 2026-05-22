<template>
  <el-dialog
    class="archive_select"
    append-to-body
    :close-on-click-modal="false"
    :before-close="beforeClose"
    :visible="dialogVisible"
    width="700px"
  >
    <div class="file_box">
      <div class="title_info inlineBlock">
        <div class="info_item">订单号: {{ " " + workSheet.code }}</div>
        <div class="info_item">成品名称: {{ " " + workSheet.prodName }}</div>
        <div class="info_item">客户: {{ " " + workSheet.customerName }}</div>
      </div>
      <el-popover
        v-model="isShow"
        placement="bottom"
        width="200"
        trigger="click"
        @show="showPopover"
        :disabled="orderState =='SUBMITTED'"
      >
        <el-select v-model="form.type" clearable placeholder="请选择文件类型">
          <el-option
            v-for="item in fileTypes"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <el-select v-model="form.resourceId" clearable placeholder="部件">
          <el-option
            v-for="item in workSheet.parts"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
        <el-upload
          class="file_upload"
          :action="baseUrl + '/erp/planning/upload'"
          :file-list="fileList"
          :headers="headers"
          :show-file-list="false"
          :before-upload="beforeAvatarUpload"
          :on-success="uploadSuccess"
          :on-error="uploadError"
          :data="form"
          name="multipartFile"
        >
          <el-button
            class="filter-item"
            size="mini"
            :loading="importLoading"
            type="info"
            icon="el-icon-upload2"
          >选择文件</el-button>
        </el-upload>
        <el-button slot="reference" size="mini">上传</el-button>
      </el-popover>
      <div class="file_table">
        <el-table
          border
          highlight-current-row
          :data="tableList"
          style="width: 100%"
        >
          <el-table-column prop="type" label="文件类型" />
          <el-table-column prop="partName" label="部件名称" />
          <el-table-column prop="name" label="文件名" show-overflow-tooltip />
          <el-table-column prop="size" label="文件大小" />
          <el-table-column
            prop="gmtCreate"
            label="上传时间"
            show-overflow-tooltip
          />
          <el-table-column prop="uploadMan" label="上传人" />
          <el-table-column label="操作">
            <template slot-scope="scope">
              <el-button
                type="text"
                size="mini"
                @click="download(scope.row)"
              >下载</el-button>
              <el-popconfirm
                title="确定删除吗？"
                @confirm="del(scope.row.id)"
              >
                <el-button
                  slot="reference"
                  type="text"
                  size="mini"
                  :disabled="orderState =='SUBMITTED'"
                >删除</el-button>
              </el-popconfirm>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          :hide-on-single-page="singlePage"
          small
          layout="prev, pager, next"
          :total="total"
          :page-size.sync="query.size"
          :current-page.sync="query.current"
          @current-change="pageChange"
        />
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
// import { queryFileType } from '@/api/enum'
import workOption from '@/api/production/workSheet'
import { initData } from '@/api/data'
import { getToken } from '@/utils/auth'
export default {
  name: 'FileList',
  props: {
    workSheet: {
      type: Object
    }
  },
  data() {
    return {
      baseUrl: process.env.NODE_ENV === 'development' ? process.env.VUE_APP_BASE_API : window.BASE_URL,
      query: {
        current: 1,
        size: 6
      },
      form: {
        type: null,
        resourceId: null,
        // resourceType:null,
      },
      fileTypes: [],
      fileList: [],
      tableList: [],
      dialogVisible: false,
      selectedRow: {},
      total: null,
      importLoading: false,
      singlePage: false,
      isShow: false,
      orderState:''
    }
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem('dbName')
      }
    }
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

    console.log(this.workSheet,'123')
    // return
      // console.log(this.form);
      if (this.form.type === null || this.form.type === '') {
        this.$message.error('请选择类型')
        return false
      }
      if (this.form.resourceId === null || this.form.resourceId === '') {
        this.$message.error('请选择部件')
        return false
      }
      // this.form.resourceType="sa_planning"
      this.form.resourceCode = this.workSheet.code
      // this.form.saleOrderDetailsId = this.workSheet.parts[0].saleOrderDetailsId
      this.form.resourceId = this.workSheet.parts[0].saleOrderDetailsId
      // this.form.partId=this.workSheet.resourceId
      this.form.resourceDetailsId = this.workSheet.resourceId
      // this.form.partName = this.workSheet.parts[0].name

      var testmsg = file.name.substring(file.name.lastIndexOf('.') + 1)
      const extension1 = testmsg === 'pdf'
      const extension2 = testmsg === 'PDF'
      if (
        !extension1 &&
        !extension2
      ) {
        this.$message({
          message: '上传文件只能是.pdf,.PDF格式!',
          type: 'warning'
        })
        return false
      } else {
        this.importLoading = true
        return true
      }
    },

    clearForm() {
      this.form.type = ''
      this.form.resourceId = ''
    },

    // 上传成功后
    uploadSuccess(res, file, fileList) {
      // console.log(123);
      // if (res.success) {
        // console.log(456);
        this.$message.success('导入成功！')
        this.fileList = []
        this.importLoading = false
        this.isShow = false
        this.clearForm()
        this.getFileList()
      // } else {
      //   this.$message.error('导入失败')
      //   this.importLoading = false
      //   this.isShow = false
      // }
    },

    download(row) {
      const str = row.name
      const name = row.name.substring(0, str.lastIndexOf('.'))
      const suffix = row.name.substring(str.lastIndexOf('.') + 1, str.length)
      this.downloadFun(row.path, str, suffix)
    },

    downloadFun(href, name, suffix) {
      // const link = document.createElement('a')
      // link.style.display = 'none'
      // link.href = href
      // document.body.appendChild(link)
      // link.click()
      // document.body.removeChild(link)
      this.downloadReName(href,name)
    },
//解决下载名乱码问题
    getBlob(url) {
      return new Promise((resolve) => {
        const xhr = new XMLHttpRequest();

        xhr.open("GET", url, true);
        xhr.responseType = "blob";
        xhr.onload = () => {
          if (xhr.status === 200) {
            resolve(xhr.response);
          }
        };

        xhr.send();
      });
    },
    downloadReName(url, filename) {
      this.getBlob(url).then((blob) => {
        this.saveAs(blob, filename);
      });
    },
    saveAs(blob, filename) {
      if (window.navigator.msSaveOrOpenBlob) {
        navigator.msSaveBlob(blob, filename);
      } else {
        const link = document.createElement("a");
        const body = document.querySelector("body");

        link.href = window.URL.createObjectURL(blob);
        link.download = filename;

        // fix Firefox
        link.style.display = "none";
        body.appendChild(link);

        link.click();
        body.removeChild(link);

        window.URL.revokeObjectURL(link.href);
      }
    },

    del(id) {
      workOption.delPlanFile(id).then(res => {
        if (res.success) {
          this.getFileList()
        }
      })
    },

    showPopover() {
      this.form.resourceId = this.workSheet.resourceId
    },

    getFileList() {
      workOption.planFileList(this.workSheet.parts[0].saleOrderDetailsId).then(res => {
        if (res.success) {
          this.tableList = res.data.content
          if (this.tableList.length <= 1) {
            this.singlePage = true
          }
        }
      })
    },

    getFileType() {
      this.fileTypes=[{label: "PDF文件",value: "PDF"}]
      // queryFileType().then(res => {
      //   if (res.success) {
      //     this.fileTypes = EnumToArray(res.data)
      //   }
      // })
    },

    openDialog({state}) {
      console.log(this.workSheet,'workSheet')
      this.getFileType()
      this.getFileList()
      this.dialogVisible = true
      this.orderState = state
    },

    beforeClose() {
      this.dialogVisible = false
    },

    pageChange(val) {
      this.query.current = val
    }
  },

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
