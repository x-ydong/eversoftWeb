<template>
  <el-dialog
    class="work_sheet"
    append-to-body
    :close-on-click-modal="false"
    :before-close="beforeClose"
    :visible="dialogVisible"
    width="45%"
  >
    <div class="cus_box">
      <div class="search_header">
        <el-select
          v-model="cusQuery.customerTypeId"
          size="mini"
          class="filter-item"
          style="width:150px"
          clearable
          placeholder="客户类型"
          @visible-change="cusTypeChange"
        >
          <el-option
            v-for="item in cusTypes"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
        <el-input
          v-model="cusQuery.blurry"
          clearable
          size="mini"
          placeholder="客户名称"
          style="width:150px"
          @keyup.enter.native="getCustomer(cusQuery)"
        />
        <el-button
          size="mini"
          icon="el-icon-search"
          type="success"
          @click="getCustomer(cusQuery)"
          >搜索</el-button
        >
        <el-button
          size="mini"
          icon="el-icon-plus"
          type="primary"
          @click="addCustomer()"
          >新增</el-button
        >
      </div>
      <div class="cus_table">
        <el-table
          border
          highlight-current-row
          :data="customers"
          v-loading="tableLoading"
          style="width: 100%"
          @current-change="handleCurrentChange"
          @row-dblclick="driectSelect"
        >
          <el-table-column prop="name" label="客户名称" />
          <el-table-column prop="linkman" label="联系人" width="150" />
          <el-table-column prop="tel" label="联系电话" width="150" />
          <el-table-column
            fixed="right"
            label="操作"
            width="100">
            <template slot-scope="scope">
              <el-button
                @click.native.prevent="submitSelect(scope.row)"
                size="mini" type="info" plain>
                选择
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          small
          layout="prev, pager, next"
          :total="total"
          :page-size.sync="cusQuery.size"
          :current-page.sync="cusQuery.current"
          @current-change="pageChange"
        />
      </div>
    </div>
    <!--表单渲染-->
    <eForm
      :customers="customers"
      :follow-man="followman"
      :customer-type="cusTypes"
      :counter-man="counterMan"
      :customer-lv-array="customerLvArray"
    />

    <!-- <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitSelect">确 定</el-button>
    </span> -->
  </el-dialog>
</template>

<script>
import { initData } from "@/api/data";
import eForm from '@/views/base/customer/module/form.vue'
import CRUD, { presenter } from '@crud/crud'
import crudCustomer from '@/api/base/customer'
export default {
  name: "CustomerSelecter",
  components: {  eForm, },
  cruds() {
    return CRUD({
      title: '客户',
      url: '/base/customer',
      sort: ['id,desc'],
      crudMethod: { ...crudCustomer },
      query: {
        enabled: 1
      }
    })
  },
  props:{
    showCuser:{
      type:Boolean
    }
  },
  mixins: [presenter()],
  data() {
    return {
      cusQuery: {
        current: 1,
        size: 10,
        enabled: true
      },
      cusTypes: [],
      customers: [],
      selectedRow: {},
      total: null,
      // 跟单员
      followman: [],
      // 业务员
      counterMan: [],
      // 联系人
      linkMan: [],
      customerLvArray: [],
      tableLoading:false
    };
  },
  computed: {
    dialogVisible: {
      get() {
        return this.showCuser
      },
      set(val) {
        this.$emit('update:showCuser', val)
      }
    }
  },
  methods: {
    addCustomer(){
      this.getCustomerType()
      this.getCustomerLvDict()
      this.getCounterman()
      this.getFollowman()
      this.crud.toAdd()
    },
    // 获取客户等级字典
    getCustomerLvDict() {
      crudCustomer.getCustomerLvDict().then(res => {
        if (res.success) {
          this.customerLvArray = res.data.content
        }
      })
    },
    // 获取业务员
    getCounterman() {
      crudCustomer.getCounterman().then(res => {
        if (res.success) {
          this.counterMan = res.data.content
        }
      })
    },
    // 获取跟单员
    getFollowman() {
      crudCustomer.getFollowman().then(res => {
        if (res.success) {
          this.followman = res.data.content
        }
      })
    },
    driectSelect(row) {
      this.$parent.getSelectCustomer(this.selectedRow);
      this.dialogVisible = false;
    },

    submitSelect(row) {
      //this.$parent.getSelectCustomer(this.selectedRow);
      this.$parent.getSelectCustomer(row);
      this.dialogVisible = false;
    },

    openDialog() {
      this.dialogVisible = true;
      this.getCustomer(this.cusQuery);
    },

    beforeClose() {
      this.dialogVisible = false;
    },

    // 请求客户数据
    getCustomer(query) {
      this.tableLoading = true
      if (query.customerTypeId === null || query.customerTypeId === "") {
        query.customerTypeId = undefined;
      } else if (query.blurry === null || query.blurry === "") {
        query.blurry = undefined;
      }
      query.enabled = true;
      const params = { ...query };
      const cusUrl = "/base/customer";
      initData(cusUrl, params).then(res => {
        if (res.success) {
          this.customers = res.data.content;
          this.total = res.data.totalElements;
          this.tableLoading = false
        }else{
          this.tableLoading = false
        }
      });
    },

    handleCurrentChange(val) {
      if (val !== null) {
        this.selectedRow = { ...val };
      }
    },

    pageChange(val) {
      this.cusQuery.current = val;
      this.getCustomer(this.cusQuery);
    },

    // 获取客户类型
    getCustomerType() {
      crudCustomer.getCustomerType().then(res => {
        if (res.success) {
          this.cusTypes = res.data.content
        }
      })
    },

    cusTypeChange(e) {
      if (e) {
        this.getCustomerType();
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.cus_table {
  margin-top: 10px;
}
</style>
