<template>
  <el-dialog
    class="die_select"
    append-to-body
    :close-on-click-modal="false"
    :before-close="beforeClose"
    :visible="dialogVisible"
    width="960px"
  >
    <div class="die_con">
      <div class="search_header flex">
        <!--  <el-select
          v-if="type===2"
          v-model="dieQuery.mouldType"
          size="mini"
          clearable
          filterable
          placeholder="请选择模具类型"
          style="width:150px"
          class="filter-item"
          @change="queryDieData(dieQuery)"
        >
          <el-option
            v-for="item in mouldType"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select> -->

        <!-- <el-select
          v-model="dieQuery.customerId"
          size="mini"
          clearable
          filterable
          placeholder="请选择客户"
          style="width: 150px"
          class="filter-item"
          @visible-change="queryCus($event)"
          @change="queryDieData(dieQuery)"
        >
          <el-option
            v-for="item in customers"
            :key="item.key"
            :label="item.label"
            :value="item.value"
            :disabled="item.enableLocation"
          />
        </el-select> -->
        <el-select
          v-model="dateType"
          size="mini"
          class="filter-item"
          placeholder="请选择日期类型"
          style="width: 230px"
        >
          <el-option
            v-for="item in dateOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <date-range-picker
          v-model="date"
          class="date-item"
          size="mini"
          style="width: 300px"
        />
        <el-input
          v-model="dieQuery.blurry"
          clearable
          size="mini"
          placeholder="请输入搜索内容"
          style="width: 210px"
          class="filter-item"
          @keyup.enter.native="handleQuery(dieQuery)"
        />

        <el-button
          size="mini"
          icon="el-icon-search"
          @click="handleQuery(dieQuery)"
          >查询</el-button
        >
        <el-button
          style="margin-left: 0 !important"
          size="mini"
          icon="el-icon-plus"
          @click="addDieData"
          >新增</el-button
        >

        <!-- <el-button
          style="margin-left:0 !important;"
          size="mini"
          icon="el-icon-search"
          @click="queryAll"
        >全部</el-button> -->
      </div>
      <div class="cus_table" v-if="dialogVisible">
        <el-table
          border
          highlight-current-row
          :data="dieList"
          style="width: 100%"
          height="460px"
          @current-change="handleCurrentChange"
          @selection-change="multipleSelect"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="customerName" label="客户名称" />
          <el-table-column prop="code" label="模具编号" />
          <el-table-column prop="name" label="模具名称" />
          <el-table-column prop="size" label="模具尺寸" />
          <el-table-column prop="storageArea" label="模具位置" />
          <el-table-column prop="gmtLastUse" label="最后使用时间" />
          <el-table-column prop="number" label="报废阈值" />
          <el-table-column label="图像" width="100">
            <template slot-scope="scope">
              <el-image
                v-if="scope.row.imgPath"
                alt="点击预览"
                style="width: 60px; height: 60px"
                :src="scope.row.dieView[0]"
                :preview-src-list="scope.row.dieView"
              >
              </el-image>
              <span v-else>暂无</span>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          small
          layout="prev, pager, next"
          :total="total"
          :page-size.sync="dieQuery.size"
          :current-page.sync="dieQuery.current"
          @current-change="pageChange"
        />
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitSelect">确 定</el-button>
    </span>

    <AddDieModel ref="addDie" :visible.sync="addDieModelVisibl" />
  </el-dialog>
</template>

<script>
import { queryMouldType } from "@/api/enum";
import DateRangePicker from "@/components/DateRangePicker";
import { initData } from "@/api/data";
import { EnumToArray } from "@/utils/common-function";
import AddDieModel from "./AddDieModel";
export default {
  name: "DieSelecter",
  components: {
    AddDieModel,
    DateRangePicker,
  },
  props: {},
  data() {
    return {
      addDieModelVisibl: false,
      date: "",
      // 日期类型标识--0:创建 1：近期
      dateType: 0,
      dateOptions: [
        { value: 0, label: "按创建日期查询" },
        { value: 1, label: "按近期使用时间查询" },
      ],
      dialogVisible: false,
      dieQuery: {
        current: 1,
        size: 10,
        enabled: true,
      },
      dieList: [],
      selectedRow: {},
      total: null,
      customers: [],
      mouldType: [],
      type: "",
      selectList: [],
      currentPage: 1,
      //是否单选
      isSingle:false
    };
  },
  watch: {
    // 监听日期选择
    date(val) {
      this.dateType === 0
        ? this.$set(this.dieQuery, "gmtCreate", val)
        : this.$set(this.dieQuery, "gmtLastUse", val);
    },
    // 监听日期类型
    dateType(val) {
      // 如果以选择日期，改变日期类型
      if (this.date !== "" && this.date !== "null") {
        // 清除query对象中已存在的字段
        this.dieQuery.gmtCreate
          ? this.$delete(this.dieQuery, "gmtCreate")
          : this.dieQuery.gmtLastUse
          ? this.$delete(this.dieQuery, "gmtLastUse")
          : "";
        // 重新添加新的键值对
        val === 0
          ? this.$set(this.dieQuery, "gmtCreate", this.date)
          : this.$set(this.dieQuery, "gmtLastUse", this.date);
      }
    },
    "dieQuery.customerId": {
      handler() {
        if (
          this.dieQuery.customerId === "" ||
          this.dieQuery.customerId === null
        ) {
          this.$delete(this.dieQuery, "customerId");
        }
      },
    },
  },
  methods: {
    // 新增刀模数据
    addDieData() {
      if (this.dieQuery.customerId && this.dieQuery.customerId != '') {
        this.$set(this.$refs.addDie.form, 'customerId', this.dieQuery.customerId);
      }
      this.addDieModelVisibl = true;
    },
    preview(path) {
      console.log(path);
    },

    queryAll() {
      const query = {
        current: 1,
        size: 10,
      };
      this.queryDieData(query);
    },

    multipleSelect(list) {
      this.selectList = list;
      if(this.isSingle){
        this.$parent.getSelectDie(this.selectList);
        this.dialogVisible = false
      }
    },

    // 查询模具类型
    getMouldType() {
      queryMouldType().then((res) => {
        if (res.success) {
          this.mouldType = EnumToArray(res.data);
        }
      });
    },

    submitSelect() {
      if (this.type === 1) {
        const dieId = [];
        const dieCodes = [];
        console.log(this.selectList);
        if (this.selectList.length > 0) {
          this.selectList.forEach((item) => {
            dieId.push(item.id);
            let obj = {
              code: item.code,
              imgPath: item.imgPath,
              size: item.size,
              name: item.name,
              scrap:item.scrap
            };
            dieCodes.push(obj);
          });
          dieCodes.forEach((ite) => {
            ite.imgPath = ite.imgPath.toString();
          });
        }
        this.$parent.getSelectDie(dieId, dieCodes);
      } else {
        const goldIds = [];
        const goldCodes = [];
        if (this.selectList.length > 0) {
          this.selectList.forEach((item) => {
            goldIds.push(item.id);
            let obj = {
              code: item.code,
              imgPath: item.imgPath,
              size: item.size,
              name: item.name,
            };
            goldCodes.push(obj);
          });
          goldCodes.forEach((ite) => {
            ite.imgPath = ite.imgPath.toString();
          });
        }
        this.$parent.getSelectMoudle(goldIds, goldCodes);
      }
      this.dialogVisible = false;
      this.selectList = [];
      this.selectedRow = {};
    },

    openDialog(customerId, type, isSingle = false) {
      // this.$set(this.dieQuery, "customerId", customerId);
      this.dialogVisible = true;
      // this.customers = [];
      // this.getCustomer();
      this.type = type;
      this.isSingle = isSingle
      type === 2
        ? this.$set(this.dieQuery, "mouldType", "GOLD")
        : this.$set(this.dieQuery, "mouldType", "DIE");
      this.queryDieData(this.dieQuery);
      this.getMouldType();
    },

    beforeClose() {
      this.dialogVisible = false;
    },

    // 打开客户选择下拉框事件
    // queryCus(e) {
    //   if (e) {
    //     // this.customers = [];
    //     // this.currentPage = 1;
    //     this.getCustomer();
    //   }
    // },

    // // 请求客户数据
    // getCustomer() {
    //   // const params = {
    //   //   current: this.currentPage,
    //   //   size: 50,
    //   //   sort: ["id,desc"],
    //   //   blurry: this.filterName || '',
    //   // };
    //   // const cusUrl = "/base/customer";
    //   const cusUrl = "/acl/combo/customerAll"
    //   initData(cusUrl).then((res) => {
    //     if (res.success) {
    //       // this.total = res.data.totalPages
    //       // this.customers = [...this.customers, ...res.data.content];
    //       this.customers = JSON.parse(JSON.stringify(res.data.content))
    //     }
    //   })
    // },
    // 点击查询设置
    handleQuery(query) {
      query.current = 1;
      this.queryDieData(query);
    },

    // 请求刀模数据
    queryDieData(query) {
      if (query.blurry === null || query.blurry === "") {
        query.blurry = undefined;
      }
      this.customerId ? (query.customerId = this.customerId) : "";
      let params = { ...query };
      const dieUrl = "/base/die/page";
      initData(dieUrl, params).then((res) => {
        if (res.success) {
          this.dieList = res.data.content;
          this.total = res.data.totalElements;
        }
      });
    },

    handleCurrentChange(val) {
      if (val !== null) {
        this.selectedRow = { ...val };
      }
    },

    pageChange(val) {
      this.dieQuery.current = val;
      this.queryDieData(this.dieQuery);
    },
  },
};
</script>

<style lang="scss" scoped>
.search_header {
  justify-content: space-between;
}

.cus_table {
  margin-top: 10px;
}
</style>
