<template>
  <div style="width: 100%">
    <div class="file_box">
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
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'downloadFile',
  props: {
    tableList: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {
    }
  },
  methods: {

    download(row) {
      const str = row.name
      const name = row.name.substring(0, str.lastIndexOf('.'))
      const suffix = row.name.substring(str.lastIndexOf('.') + 1, str.length)
      this.downloadFun(row.path, name, suffix)
    },

    downloadFun(href, name, suffix) {
      debugger;
      if (href == '') {
        this.$message.warning('下载地址异常')
        return
      }
      const x = new window.XMLHttpRequest();
      x.open('GET', href, true);
      x.responseType = 'blob';
      x.onload = () => {
          const url = window.URL.createObjectURL(x.response);
          const a = document.createElement('a');
          a.href = url;
          a.download = name + '.' + suffix;
          a.click();
      };
      x.send();
      // const link = document.createElement('a')
      // link.style.display = 'none'
      // // 设置下载地址
      // link.setAttribute('href', href)
      // // 设置文件名
      // link.setAttribute('download', name)
      // document.body.appendChild(link)
      // link.click()
      // document.body.removeChild(link)
    },

    beforeClose() {
      this.dialogVisible = false
    },
  }

}
</script>

<style lang="scss" scoped>
.file_box {
  width: 99%;
  margin: auto;
  padding-top: 10px;
  .file_table {
    margin-top: 10px;
  }
}
</style>
