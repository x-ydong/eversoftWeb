<template>
  <div class="app-container">
    <div class="add">
      <div class="buttons">
        <el-button
          style="margin: 5px"
          v-for="(item, index) in add.buttonList"
          :key="index"
          :type="item.col"
          size="mini"
          @click="handleClick_material(item.type)"
        >{{ item.text }}</el-button>
      </div>
    </div>
    <!-- 客户 -->
    <AdvancedForm
      :formName="'addForm_upper'"
      :configuration="add.configurationUpper"
      :deliveryButtonData="add.buttonData"
      :deliveryButtonShow="add.buttonShow"
      @chooseDialog="handleChooseDialog"
    />
    <!-- 物料 -->
    <div class="material">
      <div class="btns">
        <el-button
          style="margin: 5px"
          v-for="(item, index) in lowerBtns"
          :key="index"
          :type="item.col"
          size="mini"
          :plain="item.plain"
          @click="handleClick_add(item.type)"
        >{{ item.text }}</el-button>
      </div>
      <el-tabs v-model="activeName" @tab-click="handleClick">
        <el-tab-pane
          :label="`${index})`"
          :name="index"
          v-for="(item,index) in tabList"
          :key="index"
        >
          <AdvancedForm
            :formName="`addForm_lower${item.index}`"
            :configuration="item"
            :deliveryButtonData="add.buttonData"
            :deliveryButtonShow="add.buttonShow"
          />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>
import AdvancedForm from '@/components/AdvancedForm'
import ChooseClientSupplier from '@/components/ChooseClientSupplier'
import { findConfig } from '@/utils/configuration.js'
export default {
  name: 'AddEditReview',
  components: {
    AdvancedForm,
    ChooseClientSupplier,
  },
  props: {
    // add: {
    //   type: Object,
    //   default: () => {},
    // },
  },
  data() {
    return {
      activeName: '',
      tabList: [],
      lowerBtns: [
        {
          plain: true,
          col: 'primary',
          type: 'new',
          text: '添加',
        },
        {
          plain: true,
          col: 'success',
          type: 'copy',
          text: '复制',
        },
        {
          plain: true,
          col: 'danger',
          type: 'delete',
          text: '删除',
        },
      ],
      add: {
        buttonList: [
          {
            col: 'primary',
            type: 'save',
            text: '保存',
          },
          {
            col: 'warning',
            type: 'audit',
            text: '审核',
          },
          {
            col: 'success',
            type: 'submit',
            text: '提交订单',
          },
          {
            col: 'primary',
            type: 'lock',
            text: '锁定订单',
          },
          {
            col: 'warning',
            type: 'accessory',
            text: '附件',
          },
          {
            col: 'success',
            type: 'extract',
            text: '提取订单',
          },
        ],
        buttonData: [],
        configurationUpper: [],
        configurationLower: [],
        buttonShow: false,
      },
    }
  },
  created() {},
  mounted() {
    this.hanleLayoutData_add()
  },
  watch: {},
  methods: {
    /**
     *按钮列表click事件
     */
    handleClick_add(val) {
      switch (val) {
        case 'save':
      }
    },
    /**
     *物料按钮click事件
     */
    handleClick_material(val) {
      switch (val) {
        case 'new':
          alert('new')
          break
        case 'copy':
          alert('copy')
          break
        case 'delete':
          alert('delete')
          break
      }
    },
    /**
     * tabclick
     */
    handleClick() {},
    /**
     * 新增订单-自定义布局数据处理
     */
    hanleLayoutData_add() {
      //原始数据
      let mockData = findConfig('3')
      let mockData2 = findConfig('4')
      //处理后数据(select数据+操作项添加)
      let data1 = JSON.parse(JSON.stringify(mockData))
      let data2 = JSON.parse(JSON.stringify(mockData2))
      this.add.configurationUpper = data1.layoutDetailsDtos
      this.add.configurationLower = data2.layoutDetailsDtos
      this.tabList.push(this.add.configurationLower)
    },
    /**
     * handleChooseDialog
     */
    handleChooseDialog(val) {
      //拿对应的dialog数据
      this.$layer.iframe({
        content: {
          content: ChooseClientSupplier,
          parent: this,
          data: {
            funcType: 'client',
            enabled: 1,
          },
        },
        area: ['1000px', '650px'],
        title: '新增订单',
        shade: false,
        shadeClose: false,
        maxmin: false, //开启最大化最小化
        resize: true, //允许拉伸
      })
    },
  },
}
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 10px;
}
.material {
  position: absolute;
  right: 0;
  z-index: 999;
}
</style>
