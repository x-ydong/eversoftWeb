<template>
  <el-dialog
    class="archive_select"
    append-to-body
    :close-on-click-modal="false"
    :before-close="beforeClose"
    :visible="dialogVisible"
    width="525px"
  >
    <div class="cus_box">
      <div class="search_header">
        <el-input
          v-model="archQuery.blurry"
          clearable
          size="mini"
          placeholder="档案名称"
          style="width: 200px"
          @keyup.enter.native="queryArchive(archQuery)"
        />
        <el-button
          size="mini"
          icon="el-icon-search"
          @click="queryArchive(archQuery)"
          >查询</el-button
        >
        <el-button size="mini" icon="el-icon-search" @click="queryAll"
          >全部</el-button
        >
        <el-button
          size="mini"
          icon="el-icon-search"
          v-if="flag && flag == '新单' ? true : false"
          @click="addArchive"
          >新增
        </el-button>
      </div>
      <div class="cus_table">
        <el-table
          border
          highlight-current-row
          :data="archives"
          style="width: 100%"
          @current-change="handleCurrentChange"
          @selection-change="handleSelectionChange"
        >
          <el-table-column
            v-if="isSelection"
            type="selection"
            width="50"
          ></el-table-column>
          <el-table-column
            prop="code"
            :label="tableHeaderTtile == 1 ? '资料袋号' : '正/背版号'"
          />
          <el-table-column prop="name" label="档案名称" />
        </el-table>
        <el-pagination
          small
          layout="prev, pager, next"
          :total="total"
          :page-size.sync="archQuery.size"
          :current-page.sync="archQuery.current"
          @current-change="pageChange"
        />
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitSelect">确 定</el-button>
    </span>
    <eForm :visible.sync="addArchiveDiag" :newData="newData" />
  </el-dialog>
</template>

<script>
import { initData } from "@/api/data";
import eForm from "./eform";
export default {
  name: "ArchiveSelecter",
  props: {
    customerId: {
      required: true,
    },
    isSelection: {
      type: Boolean,
      default: false,
    },
    tableHeaderTtile: {
      type: String,
      default: "编号",
    },
    // type
  },
  components: {
    eForm,
  },
  data() {
    return {
      dialogVisible: false,
      archQuery: {
        current: 1,
        size: 10,
        enabled: true,
        type: 0,
        blurry: "",
      },
      workBag: [],
      archives: [],
      selectedRow: {},
      total: null,
      flag: null,
      addArchiveDiag: false,
      newData: null,
      isAll: false,
    };
  },
  methods: {
    addArchive() {
      this.addArchiveDiag = true;
    },
    submitSelect() {
      // if (this.flag) {
      //   this.$parent.getSelectArchive(
      //     Object.assign({ flag: this.flag }, this.selectedRow)
      //   );
      // } else {
      //   this.$parent.getSelectArchive(this.selectedRow);
      // }
      let ids = [];
      let code = [];
      if (this.workBag.length) {
        ids = this.workBag.map((item) => {
          return item.id;
        });
        code = this.workBag.map((item) => {
          return item.code;
        });
      }
      this.$parent.getSelectArchive(ids, code, this.selectedRow);
      this.flag = null;
      this.dialogVisible = false;
    },

    openDialog(data) {
      console.log(data, "openDialogopenDialog");
      if (data) {
        this.flag = data.flag;
        this.newData = data;
        this.archQuery.blurry = data.blurry;
        this.archQuery.type = data.type;
      }
      this.dialogVisible = true;
      this.queryArchive(this.archQuery);
    },

    beforeClose() {
      this.isAll = false;
      this.archQuery.current = 1;
      this.dialogVisible = false;
    },

    queryAll() {
      const query = {
        current: 1,
        size: 10,
        enabled: true,
        type: this.archQuery.type,
      };
      this.isAll = true;
      this.queryArchive(query);
    },

    // 请求档案数据
    queryArchive(query) {
      if (query.blurry === null || query.blurry === "") {
        query.blurry = undefined;
      }
      if (this.isAll) {
        query.customerId = undefined;
      } else {
        this.customerId
          ? (query.customerId = this.customerId)
          : (query.customerId = undefined);
      }

      const archiveUrl = "/base/archive/page";
      initData(archiveUrl, query).then((res) => {
        if (res.success) {
          this.archives = res.data.content;
          this.total = res.data.totalElements;
        }
      });
    },

    handleCurrentChange(val) {
      this.workBag = [];
      if (val !== null) {
        this.workBag.push(val);
        this.selectedRow = { ...val };
      }
    },
    handleSelectionChange(val) {
      this.workBag = val;
    },
    pageChange(val) {
      this.archQuery.current = val;
      this.queryArchive(this.archQuery);
    },
  },
};
</script>

<style lang="scss" scoped>
.cus_table {
  margin-top: 10px;
}
</style>
