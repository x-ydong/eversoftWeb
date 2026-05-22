<template>
  <el-dialog append-to-body :close-on-click-modal="false" :before-close="crud.cancelCU" :visible="crud.status.cu > 0"
    :title="crud.status.title" width="500px">
    <el-form ref="form" :inline="true" :model="form" :rules="rules" size="small" label-width="150px" f>
      <el-form-item label="供应商编号">
        <el-input v-model="form.code" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="供应商类型" prop="supplierTypeId">
        <el-select v-model="form.supplierTypeId" placeholder="请选择" style="width: 200px;"
          @visible-change="queryCus($event)">
          <el-option v-for="item in supplierType" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="供应商名称" prop="name">
        <el-input v-model="form.name" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="供应商简称" prop="shortName">
        <el-input v-model="form.shortName" style="width: 200px;" />
      </el-form-item>
      <!--  <el-form-item label="状态" prop="enabled">
        <el-radio-group v-model="form.enabled">
          <el-radio label="true">启用</el-radio>
          <el-radio label="false">禁用</el-radio>
        </el-radio-group>
      </el-form-item> -->
      <!-- 编辑状态下下拉选择联系人 -->
      <el-form-item v-if="crud.status.edit === 1" label="联系人">
        <el-select v-model="form.linkman" placeholder="请选择" style="width: 200px;" @change="linkChange"
          @visible-change="getLinkMan($event)">
          <el-option v-for="item in linkMan" :key="item.id" :label="item.linkman" :value="item.linkman" />
        </el-select>
      </el-form-item>
      <!-- end -->
      <!-- 新增 -->
      <el-form-item v-else label="联系人" prop="linkman">
        <el-input v-model="form.linkman" style="width: 200px;" />
      </el-form-item>
      <!-- end -->
      <el-form-item>
        <el-tooltip content="新增联系人" placement="top">
          <el-button :disabled="!form.id" type="text" @click="addNewLink"><i class="el-icon-circle-plus-outline" />
          </el-button>
        </el-tooltip>
      </el-form-item>
      <el-form-item label="职位" prop="position">
        <el-input v-model="form.position" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="联系电话" prop="tel">
        <el-input v-model="form.tel" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="供应商地址" prop="address">
        <el-input v-model="form.address" type="textarea" style="width: 200px;" />
      </el-form-item>

      <el-form-item label="开户行" prop="bank">
        <el-input v-model="form.bank" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="税号" prop="taxCode">
        <el-input v-model="form.taxCode" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="银行账号" prop="account">
        <el-input v-model="form.account" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="账期" prop="within">
        <el-input v-model="form.within" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="采购内容" prop="purchaseContent">
        <el-input v-model="form.purchaseContent" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="采购类别" prop="purchaseType">
        <el-input v-model="form.purchaseType" style="width: 200px;" />
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="crud.cancelCU">
        取消
      </el-button>
      <el-button :loading="crud.status.cu === 2" type="primary" @click="crud.submitCU">
        确认
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import bus from "@/utils/bus";
import { form } from '@crud/crud'
const defaultForm = {
  id: '',
  code: '',
  name: '',
  linkman: '',
  supplierTypeId: '',
  shortName: '',
  tel: '',
  position: '',
  enabled: true,
  address: '',
  bank: '',
  taxCode: '',
  account: ''
}
export default {
  mixins: [form(defaultForm)],
  props: {
    suppliers: {
      type: Array,
      required: true
    },
    supplierType: {
      type: Array,
      required: true
    },
    counterMan: {
      type: Array,
      required: true
    },
    linkMan: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      rules: {
        supplierTypeId: [
          { required: true, message: '请选择供应商类型', trigger: 'change' }
        ],
        name: [{ required: true, message: '请输入名称', trigger: 'blur' }]
      }
    }
  },
  created() {
    this.$parent.getSupplierType()
    this.$parent.getCounterman()
  },
  mounted() {
    bus.$on('refresh', this.refresh)
    // this.$parent.getLinkById(this.form.id)
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off('refresh')
  },
  methods: {
    refresh() {
      this.$emit("refresh")
    },
    addNewLink() {
      this.$parent.opneLink(this.form.id)
    },

    // 联系人选择改变时
    linkChange(e) {
      const list = this.linkMan
      const linkman = list.filter(item => {
        return item.linkman === e
      })
      this.form.tel = linkman[0].tel
      this.form.position = linkman[0].position
    },

    queryCus(e) {
      if (e) {
        let res = this.$parent.getSupplierType();
        console.log(res);
      }
    },

    getLinkMan(e) {
      if (e) {
        this.$parent.getLinkMan(this.form.id)
      }
    },

    getCounterman(e) {
      if (e) {
        this.$parent.getCounterman()
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
</style>
